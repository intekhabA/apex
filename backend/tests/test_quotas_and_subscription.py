import pytest
from datetime import datetime, timedelta, timezone
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_lab_user_limit_enforcement(client: AsyncClient, seed_test_data):
    """Test requirement: Lab staff user limit is enforced (default 4).
    When limit is reached, lab admin gets 403 Forbidden instructing to contact support.
    """
    # 1. Login as Super Admin
    sa_login = await client.post("/api/auth/login", json={
        "email": "superadmin@diagnolab.com",
        "password": "SuperAdmin@123",
    })
    assert sa_login.status_code == 200
    sa_token = sa_login.json()["data"]["tokens"]["access_token"]
    sa_headers = {"Authorization": f"Bearer {sa_token}"}

    # 2. Super Admin onboards a lab with max_users=2
    lab_payload = {
        "code": "LAB-QUOTA",
        "name": "Quota Test Lab",
        "email": "quota@lab.com",
        "phone": "+91 99999 33333",
        "address_street": "123 Quota Lane",
        "city": "Bengaluru",
        "state": "Karnataka",
        "postal_code": "560001",
        "country": "India",
        "max_users": 2,
        "max_reports": 10,
        "initial_admin_first_name": "Quota",
        "initial_admin_last_name": "Admin",
        "initial_admin_email": "admin@quotalab.com",
        "initial_admin_password": "AdminPassword@123",
    }
    create_res = await client.post("/api/admin/laboratories", headers=sa_headers, json=lab_payload)
    assert create_res.status_code == 201
    lab_data = create_res.json()["data"]
    lab_id = lab_data["id"]
    assert lab_data["max_users"] == 2

    # 3. Login as the newly created Lab Admin (User #1)
    admin_login = await client.post("/api/auth/login", json={
        "email": "admin@quotalab.com",
        "password": "AdminPassword@123",
    })
    assert admin_login.status_code == 200
    admin_token = admin_login.json()["data"]["tokens"]["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # 4. Check subscription endpoint
    sub_res = await client.get("/api/lab/subscription", headers=admin_headers)
    assert sub_res.status_code == 200
    sub_data = sub_res.json()["data"]
    assert sub_data["max_users"] == 2
    assert sub_data["used_users"] == 1  # The lab admin
    assert sub_data["remaining_days"] is not None
    assert sub_data["remaining_days"] > 300
    assert not sub_data["is_expired"]

    # 5. Add 1 more staff user (User #2) -> should succeed
    staff1_payload = {
        "first_name": "Pooja",
        "last_name": "Tech",
        "email": "pooja@quotalab.com",
        "password": "StaffPassword@123",
        "role": "LAB_ASSISTANT",
    }
    staff1_res = await client.post("/api/lab/users", headers=admin_headers, json=staff1_payload)
    assert staff1_res.status_code == 201

    # Now used_users = 2, max_users = 2
    sub_res2 = await client.get("/api/lab/subscription", headers=admin_headers)
    assert sub_res2.json()["data"]["used_users"] == 2

    # 6. Attempt to add User #3 -> should be rejected with 403 Forbidden!
    staff2_payload = {
        "first_name": "Ramesh",
        "last_name": "Pathologist",
        "email": "ramesh@quotalab.com",
        "password": "StaffPassword@123",
        "role": "PATHOLOGIST",
    }
    staff2_res = await client.post("/api/lab/users", headers=admin_headers, json=staff2_payload)
    assert staff2_res.status_code == 403
    err_body = staff2_res.json()
    err_msg = err_body.get("message") or err_body.get("detail", "")
    assert "user limit reached" in err_msg.lower()
    assert "contact support" in err_msg.lower()

    # 7. Super Admin increases max_users to 5
    update_res = await client.put(f"/api/admin/laboratories/{lab_id}", headers=sa_headers, json={
        "max_users": 5,
    })
    assert update_res.status_code == 200
    assert update_res.json()["data"]["max_users"] == 5

    # 8. Lab Admin adds User #3 now -> should succeed
    staff3_res = await client.post("/api/lab/users", headers=admin_headers, json=staff2_payload)
    assert staff3_res.status_code == 201


@pytest.mark.asyncio
async def test_subscription_expiration_enforcement(client: AsyncClient, seed_test_data):
    """Test requirement: Lab subscription expiration blocks mutation and returns contact support alert."""
    # 1. Login as Super Admin
    sa_login = await client.post("/api/auth/login", json={
        "email": "superadmin@diagnolab.com",
        "password": "SuperAdmin@123",
    })
    sa_token = sa_login.json()["data"]["tokens"]["access_token"]
    sa_headers = {"Authorization": f"Bearer {sa_token}"}

    # 2. Onboard lab with expiration 2 days ago
    past_date = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
    lab_payload = {
        "code": "LAB-EXP",
        "name": "Expired Test Lab",
        "email": "expired@lab.com",
        "phone": "+91 99999 44444",
        "address_street": "456 Expired Way",
        "city": "Kolkata",
        "state": "West Bengal",
        "postal_code": "700001",
        "country": "India",
        "subscription_expires_at": past_date,
        "initial_admin_first_name": "Exp",
        "initial_admin_last_name": "Admin",
        "initial_admin_email": "admin@expiredlab.com",
        "initial_admin_password": "AdminPassword@123",
    }
    create_res = await client.post("/api/admin/laboratories", headers=sa_headers, json=lab_payload)
    assert create_res.status_code == 201
    lab_data = create_res.json()["data"]
    lab_id = lab_data["id"]

    # 3. Login as Lab Admin
    admin_login = await client.post("/api/auth/login", json={
        "email": "admin@expiredlab.com",
        "password": "AdminPassword@123",
    })
    admin_token = admin_login.json()["data"]["tokens"]["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # 4. Check subscription endpoint reflects expired status
    sub_res = await client.get("/api/lab/subscription", headers=admin_headers)
    assert sub_res.status_code == 200
    sub_data = sub_res.json()["data"]
    assert sub_data["is_expired"] is True
    assert sub_data["remaining_days"] == 0

    # 5. Attempting to add staff on expired lab -> 403 Forbidden
    staff_payload = {
        "first_name": "Amit",
        "last_name": "Kumar",
        "email": "amit@expiredlab.com",
        "password": "StaffPassword@123",
        "role": "LAB_ASSISTANT",
    }
    staff_res = await client.post("/api/lab/users", headers=admin_headers, json=staff_payload)
    assert staff_res.status_code == 403
    err_body = staff_res.json()
    err_msg = err_body.get("message") or err_body.get("detail", "")
    assert "subscription expired" in err_msg.lower()
    assert "contact support" in err_msg.lower()
