from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', os.environ.get('MONGODB_URL', ''))
db_name = os.environ.get('DB_NAME', 'frate_tac_db')
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Health check endpoint
@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "service": "frate-tac-api"}


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Reservation Models
class ReservationCreate(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    date: str  # Format: YYYY-MM-DD
    time: str  # Format: HH:MM
    guests: int
    notes: Optional[str] = None


class Reservation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    email: Optional[str] = None
    date: str
    time: str
    guests: int
    notes: Optional[str] = None
    status: str = "pending"  # pending, confirmed, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ReservationUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


# Blocked Slots Models
class BlockedSlotCreate(BaseModel):
    date: str  # Format: YYYY-MM-DD
    time: str  # Format: HH:MM
    reason: Optional[str] = None


class BlockedSlot(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    time: str
    reason: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


# Reservation Endpoints
@api_router.post("/reservations", response_model=Reservation)
async def create_reservation(reservation_data: ReservationCreate):
    """Create a new reservation"""
    reservation = Reservation(**reservation_data.model_dump())
    doc = reservation.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.reservations.insert_one(doc)
    return reservation


@api_router.get("/reservations", response_model=List[Reservation])
async def get_reservations(date: Optional[str] = None, status: Optional[str] = None):
    """Get all reservations, optionally filtered by date or status"""
    query = {}
    if date:
        query["date"] = date
    if status:
        query["status"] = status
    
    reservations = await db.reservations.find(query, {"_id": 0}).sort("date", 1).to_list(1000)
    
    for res in reservations:
        if isinstance(res.get('created_at'), str):
            res['created_at'] = datetime.fromisoformat(res['created_at'])
    
    return reservations


@api_router.get("/reservations/availability")
async def check_availability(date: str):
    """Check availability for a specific date and return booked time slots"""
    # Validate date format
    try:
        datetime.strptime(date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=422, detail="Formato data non valido. Usa YYYY-MM-DD")
    
    reservations = await db.reservations.find(
        {"date": date, "status": {"$ne": "cancelled"}},
        {"_id": 0, "time": 1, "guests": 1}
    ).to_list(100)
    
    # Get blocked slots for this date
    blocked_slots = await db.blocked_slots.find(
        {"date": date},
        {"_id": 0, "time": 1}
    ).to_list(100)
    blocked_times = {slot["time"] for slot in blocked_slots}
    
    # Restaurant capacity per time slot (e.g., max 30 guests per slot)
    MAX_GUESTS_PER_SLOT = 30
    
    # Count guests per time slot
    slot_counts = {}
    for res in reservations:
        time = res["time"]
        slot_counts[time] = slot_counts.get(time, 0) + res["guests"]
    
    # Available time slots based on restaurant hours
    # Tuesday-Sunday: 16:00-00:00, Monday: 19:30-00:00
    all_slots = [
        "16:00", "16:30", "17:00", "17:30", "18:00", "18:30",
        "19:00", "19:30", "20:00", "20:30", "21:00", "21:30",
        "22:00", "22:30", "23:00", "23:30"
    ]
    
    availability = []
    for slot in all_slots:
        is_blocked = slot in blocked_times
        current_guests = slot_counts.get(slot, 0)
        remaining = MAX_GUESTS_PER_SLOT - current_guests
        availability.append({
            "time": slot,
            "available": not is_blocked and remaining > 0,
            "remaining_capacity": 0 if is_blocked else max(0, remaining),
            "blocked": is_blocked
        })
    
    return {"date": date, "slots": availability}


@api_router.get("/reservations/{reservation_id}", response_model=Reservation)
async def get_reservation(reservation_id: str):
    """Get a specific reservation by ID"""
    reservation = await db.reservations.find_one({"id": reservation_id}, {"_id": 0})
    if not reservation:
        raise HTTPException(status_code=404, detail="Prenotazione non trovata")
    
    if isinstance(reservation.get('created_at'), str):
        reservation['created_at'] = datetime.fromisoformat(reservation['created_at'])
    
    return reservation


@api_router.patch("/reservations/{reservation_id}", response_model=Reservation)
async def update_reservation(reservation_id: str, update_data: ReservationUpdate):
    """Update a reservation (status, notes)"""
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    
    if not update_dict:
        raise HTTPException(status_code=400, detail="Nessun dato da aggiornare")
    
    result = await db.reservations.update_one(
        {"id": reservation_id},
        {"$set": update_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Prenotazione non trovata")
    
    reservation = await db.reservations.find_one({"id": reservation_id}, {"_id": 0})
    if isinstance(reservation.get('created_at'), str):
        reservation['created_at'] = datetime.fromisoformat(reservation['created_at'])
    
    return reservation


@api_router.delete("/reservations/{reservation_id}")
async def delete_reservation(reservation_id: str):
    """Delete a reservation"""
    result = await db.reservations.delete_one({"id": reservation_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Prenotazione non trovata")
    
    return {"message": "Prenotazione eliminata"}


# Blocked Slots Endpoints
@api_router.post("/blocked-slots", response_model=BlockedSlot)
async def create_blocked_slot(slot_data: BlockedSlotCreate):
    """Block a time slot for a specific date"""
    # Validate date format
    try:
        datetime.strptime(slot_data.date, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=422, detail="Formato data non valido. Usa YYYY-MM-DD")
    
    # Check if already blocked
    existing = await db.blocked_slots.find_one({
        "date": slot_data.date,
        "time": slot_data.time
    })
    if existing:
        raise HTTPException(status_code=400, detail="Questo orario è già bloccato")
    
    blocked_slot = BlockedSlot(**slot_data.model_dump())
    doc = blocked_slot.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.blocked_slots.insert_one(doc)
    return blocked_slot


@api_router.get("/blocked-slots", response_model=List[BlockedSlot])
async def get_blocked_slots(date: Optional[str] = None):
    """Get all blocked slots, optionally filtered by date"""
    query = {}
    if date:
        query["date"] = date
    
    slots = await db.blocked_slots.find(query, {"_id": 0}).sort("date", 1).to_list(1000)
    
    for slot in slots:
        if isinstance(slot.get('created_at'), str):
            slot['created_at'] = datetime.fromisoformat(slot['created_at'])
    
    return slots


@api_router.delete("/blocked-slots/{slot_id}")
async def delete_blocked_slot(slot_id: str):
    """Unblock a time slot"""
    result = await db.blocked_slots.delete_one({"id": slot_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Slot bloccato non trovato")
    
    return {"message": "Slot sbloccato"}


@api_router.delete("/blocked-slots/by-date-time")
async def delete_blocked_slot_by_datetime(date: str, time: str):
    """Unblock a time slot by date and time"""
    result = await db.blocked_slots.delete_one({"date": date, "time": time})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Slot bloccato non trovato")
    
    return {"message": "Slot sbloccato"}


# Admin Password Management
@api_router.post("/admin/verify-password")
async def verify_admin_password(data: dict):
    """Verify admin password"""
    password = data.get("password", "")
    
    # Get stored password or use default
    settings = await db.admin_settings.find_one({"key": "admin_password"}, {"_id": 0})
    stored_password = settings["value"] if settings else "fratetac2024"
    
    if password == stored_password:
        return {"success": True}
    else:
        raise HTTPException(status_code=401, detail="Password errata")


@api_router.post("/admin/change-password")
async def change_admin_password(data: dict):
    """Change admin password"""
    current_password = data.get("current_password", "")
    new_password = data.get("new_password", "")
    
    if not new_password or len(new_password) < 4:
        raise HTTPException(status_code=400, detail="La nuova password deve avere almeno 4 caratteri")
    
    # Get stored password or use default
    settings = await db.admin_settings.find_one({"key": "admin_password"}, {"_id": 0})
    stored_password = settings["value"] if settings else "fratetac2024"
    
    if current_password != stored_password:
        raise HTTPException(status_code=401, detail="Password attuale errata")
    
    # Update or insert new password
    await db.admin_settings.update_one(
        {"key": "admin_password"},
        {"$set": {"key": "admin_password", "value": new_password}},
        upsert=True
    )
    
    return {"success": True, "message": "Password aggiornata con successo"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()