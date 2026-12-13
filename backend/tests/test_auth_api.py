import os
os.environ.setdefault("JWT_SECRET", "test-secret-which-is-at-least-32-characters-long")
os.environ.setdefault("DATABASE_URL", "sqlite:///./test-auth.db")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.database import Base, get_db
from app.main import app

engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
TestingSession = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base.metadata.create_all(engine)


def override_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_db
client = TestClient(app)


def test_health():
    assert client.get("/health").json()["status"] == "ok"


def test_auth_requires_valid_login_and_protects_superadmin_routes():
    from app.models import StaffUser, Role
    from app.security import hash_password
    with TestingSession() as db:
        db.query(StaffUser).delete()
        db.add_all([
            StaffUser(username="admin", full_name="Admin", password_hash=hash_password("Admin-password-123"), role=Role.ADMIN.value),
            StaffUser(username="owner", full_name="Super Admin", password_hash=hash_password("Owner-password-123"), role=Role.SUPERADMIN.value),
        ])
        db.commit()
    bad = client.post("/api/auth/login", json={"username":"admin","password":"wrong"})
    assert bad.status_code == 401
    admin = client.post("/api/auth/login", json={"username":"admin","password":"Admin-password-123"})
    assert admin.status_code == 200
    admin_token = admin.json()["access_token"]
    assert client.get("/api/auth/me", headers={"Authorization":f"Bearer {admin_token}"}).status_code == 200
    admin_headers = {"Authorization":f"Bearer {admin_token}"}
    assert client.get("/api/auth/users", headers=admin_headers).status_code == 403
    assert client.get("/api/auth/audit", headers=admin_headers).status_code == 403
    assert client.post("/api/auth/users/admin", headers=admin_headers,
                       json={"username":"blocked","full_name":"Blocked","password":"Blocked-password-123"}).status_code == 403

    owner = client.post("/api/auth/login", json={"username":"owner","password":"Owner-password-123"})
    assert owner.status_code == 200
    owner_token = owner.json()["access_token"]
    owner_headers = {"Authorization":f"Bearer {owner_token}"}
    assert client.get("/api/auth/users", headers=owner_headers).status_code == 200
    created = client.post("/api/auth/users/admin", headers=owner_headers,
                          json={"username":"newadmin","full_name":"New Admin","password":"New-admin-password-123"})
    assert created.status_code == 201
    assert created.json()["role"] == "admin"
    assert "password_hash" not in created.json()

    for _ in range(5):
        failed = client.post("/api/auth/login", json={"username":"newadmin","password":"incorrect"})
        assert failed.status_code == 401
    locked = client.post("/api/auth/login", json={"username":"newadmin","password":"New-admin-password-123"})
    assert locked.status_code == 429

    assert client.post("/api/auth/logout", headers=owner_headers).status_code == 200
    audit = client.get("/api/auth/audit", headers=owner_headers)
    assert audit.status_code == 200
    actions = [row["action"] for row in audit.json()]
    assert "login_failed" in actions
    assert "admin_created" in actions
    assert "logout" in actions
