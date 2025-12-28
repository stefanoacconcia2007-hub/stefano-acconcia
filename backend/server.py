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
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models for PAC Calculator
class Period(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    months: int
    annualRate: float
    monthlyContribution: float

class OneTimeInvestment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    month: int
    amount: float

class PlanBase(BaseModel):
    name: str
    periods: List[Period]
    oneTimeInvestments: List[OneTimeInvestment] = []

class Plan(PlanBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    createdAt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PlanCreate(PlanBase):
    pass

# PAC Calculator Routes
@api_router.get("/")
async def root():
    return {"message": "PAC Calculator API"}

@api_router.post("/plans", response_model=Plan)
async def create_plan(plan_input: PlanCreate):
    plan_obj = Plan(**plan_input.model_dump())
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = plan_obj.model_dump()
    doc['createdAt'] = doc['createdAt'].isoformat()
    
    await db.plans.insert_one(doc)
    return plan_obj

@api_router.get("/plans", response_model=List[Plan])
async def get_plans():
    plans = await db.plans.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for plan in plans:
        if isinstance(plan.get('createdAt'), str):
            plan['createdAt'] = datetime.fromisoformat(plan['createdAt'])
    
    return plans

@api_router.get("/plans/{plan_id}", response_model=Plan)
async def get_plan(plan_id: str):
    plan = await db.plans.find_one({"id": plan_id}, {"_id": 0})
    
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    
    if isinstance(plan.get('createdAt'), str):
        plan['createdAt'] = datetime.fromisoformat(plan['createdAt'])
    
    return plan

@api_router.delete("/plans/{plan_id}")
async def delete_plan(plan_id: str):
    result = await db.plans.delete_one({"id": plan_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plan not found")
    
    return {"message": "Plan deleted successfully"}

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