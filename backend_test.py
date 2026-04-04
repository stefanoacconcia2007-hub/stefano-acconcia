import requests
import sys
from datetime import datetime, date, timedelta
import json

class ReservationAPITester:
    def __init__(self, base_url="https://frate-tac-home.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json() if response.content else {}
                except:
                    response_data = {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json() if response.content else {}
                    print(f"   Error response: {error_data}")
                except:
                    print(f"   Raw response: {response.text}")
                response_data = {}

            self.test_results.append({
                "name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success
            })

            return success, response_data

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.test_results.append({
                "name": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "error": str(e)
            })
            return False, {}

    def test_basic_api(self):
        """Test basic API connectivity"""
        return self.run_test("Basic API", "GET", "", 200)

    def test_availability_check(self, test_date):
        """Test availability endpoint"""
        return self.run_test(
            "Check Availability",
            "GET",
            "reservations/availability",
            200,
            params={"date": test_date}
        )

    def test_create_reservation(self, reservation_data):
        """Create a reservation"""
        success, response = self.run_test(
            "Create Reservation",
            "POST",
            "reservations",
            200,
            data=reservation_data
        )
        return response.get('id') if success else None, response

    def test_get_reservations(self, date_filter=None, status_filter=None):
        """Get reservations with optional filters"""
        params = {}
        if date_filter:
            params['date'] = date_filter
        if status_filter:
            params['status'] = status_filter
        
        test_name = "Get Reservations"
        if date_filter or status_filter:
            test_name += f" (filters: date={date_filter}, status={status_filter})"
        
        return self.run_test(
            test_name,
            "GET",
            "reservations",
            200,
            params=params
        )

    def test_get_reservation_by_id(self, reservation_id):
        """Get a specific reservation by ID"""
        return self.run_test(
            "Get Reservation by ID",
            "GET",
            f"reservations/{reservation_id}",
            200
        )

    def test_update_reservation(self, reservation_id, update_data):
        """Update a reservation"""
        return self.run_test(
            "Update Reservation",
            "PATCH",
            f"reservations/{reservation_id}",
            200,
            data=update_data
        )

    def test_delete_reservation(self, reservation_id):
        """Delete a reservation"""
        return self.run_test(
            "Delete Reservation",
            "DELETE",
            f"reservations/{reservation_id}",
            200
        )

def main():
    print("🍽️  Testing L'Osteria di Frate Tac Reservation System API")
    print("=" * 60)
    
    # Setup
    tester = ReservationAPITester()
    
    # Test dates
    tomorrow = (date.today() + timedelta(days=1)).strftime('%Y-%m-%d')
    next_week = (date.today() + timedelta(days=7)).strftime('%Y-%m-%d')
    
    # Test basic API connectivity
    success, _ = tester.test_basic_api()
    if not success:
        print("❌ Basic API connectivity failed, stopping tests")
        return 1

    # Test availability check
    success, availability_data = tester.test_availability_check(tomorrow)
    if not success:
        print("❌ Availability check failed")
        return 1
    
    print(f"📅 Available slots for {tomorrow}: {len(availability_data.get('slots', []))} slots")

    # Test reservation creation
    test_reservation = {
        "name": "Mario Rossi",
        "phone": "+39 333 1234567",
        "email": "mario.rossi@email.com",
        "date": tomorrow,
        "time": "19:30",
        "guests": 4,
        "notes": "Test reservation - please ignore"
    }
    
    reservation_id, reservation_data = tester.test_create_reservation(test_reservation)
    if not reservation_id:
        print("❌ Reservation creation failed, stopping further tests")
        return 1
    
    print(f"📝 Created reservation with ID: {reservation_id}")

    # Test getting reservations (all)
    success, all_reservations = tester.test_get_reservations()
    if success:
        reservations_list = all_reservations if isinstance(all_reservations, list) else all_reservations.get('data', [])
        print(f"📋 Total reservations: {len(reservations_list)}")

    # Test getting reservations by date
    success, date_reservations = tester.test_get_reservations(date_filter=tomorrow)
    if success:
        reservations_list = date_reservations if isinstance(date_reservations, list) else date_reservations.get('data', [])
        print(f"📅 Reservations for {tomorrow}: {len(reservations_list)}")

    # Test getting reservations by status
    success, pending_reservations = tester.test_get_reservations(status_filter="pending")
    if success:
        reservations_list = pending_reservations if isinstance(pending_reservations, list) else pending_reservations.get('data', [])
        print(f"⏳ Pending reservations: {len(reservations_list)}")

    # Test getting specific reservation
    tester.test_get_reservation_by_id(reservation_id)

    # Test updating reservation status
    tester.test_update_reservation(reservation_id, {"status": "confirmed"})

    # Test updating back to cancelled
    tester.test_update_reservation(reservation_id, {"status": "cancelled"})

    # Test deleting reservation
    tester.test_delete_reservation(reservation_id)

    # Test edge cases
    print("\n🧪 Testing Edge Cases...")
    
    # Test invalid date format
    tester.run_test(
        "Invalid Date Format",
        "GET",
        "reservations/availability",
        422,  # Expecting validation error
        params={"date": "invalid-date"}
    )

    # Test missing required fields
    invalid_reservation = {
        "name": "Test User",
        # Missing phone, date, time, guests
    }
    tester.run_test(
        "Missing Required Fields",
        "POST",
        "reservations",
        422,  # Expecting validation error
        data=invalid_reservation
    )

    # Test non-existent reservation
    tester.run_test(
        "Non-existent Reservation",
        "GET",
        "reservations/non-existent-id",
        404
    )

    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
        
        # Print failed tests summary
        failed_tests = [t for t in tester.test_results if not t['success']]
        if failed_tests:
            print("\n❌ Failed Tests:")
            for test in failed_tests:
                print(f"   - {test['name']}: Expected {test['expected_status']}, got {test['actual_status']}")
        
        return 1

if __name__ == "__main__":
    sys.exit(main())