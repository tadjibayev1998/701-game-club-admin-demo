from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from app.auth import router
from app.config import get_settings
from app.database import Base, SessionLocal, engine
from app.models import Role, StaffUser
from app.security import hash_password


def bootstrap_user(db, username, password, role):
    if not username or not password:
        return
    normalized = username.strip().lower()
    existing = db.scalar(select(StaffUser).where(StaffUser.username == normalized))
    if existing is None:
        db.add(StaffUser(username=normalized, full_name=role.title(),
                         password_hash=hash_password(password), role=role))
        db.commit()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    settings = get_settings()
    with SessionLocal() as db:
        bootstrap_user(db, settings.bootstrap_admin_username, settings.bootstrap_admin_password, Role.ADMIN.value)
        bootstrap_user(db, settings.bootstrap_superadmin_username, settings.bootstrap_superadmin_password, Role.SUPERADMIN.value)
    yield


settings = get_settings()
app = FastAPI(title="701 Game Club Authentication API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware, allow_origins=settings.allowed_origins, allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"], allow_headers=["Authorization", "Content-Type"],
)
app.include_router(router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "701-admin-auth"}
