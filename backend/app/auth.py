from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.config import get_settings
from app.database import get_db
from app.models import AuthAuditLog, Role, StaffUser
from app.schemas import CreateAdminRequest, LoginRequest, TokenRead, UserRead
from app.security import create_access_token, hash_password, verify_password, decode_access_token

router = APIRouter(prefix="/api/auth", tags=["authentication"])
bearer = HTTPBearer(auto_error=False)


def audit(db: Session, username: str, action: str, request: Request, details: str = ""):
    db.add(AuthAuditLog(
        username=username, action=action,
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent", "")[:300],
        details=details,
    ))


def current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> StaffUser:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Authentication required")
    payload = decode_access_token(credentials.credentials)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired access token")
    user = db.scalar(select(StaffUser).where(StaffUser.username == payload["sub"]))
    if user is None or not user.is_active or user.role != payload.get("role"):
        raise HTTPException(status_code=401, detail="Account is inactive or session is no longer valid")
    return user


def require_superadmin(user: StaffUser = Depends(current_user)) -> StaffUser:
    if user.role != Role.SUPERADMIN.value:
        raise HTTPException(status_code=403, detail="Super Admin permission required")
    return user


@router.post("/login", response_model=TokenRead)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    settings = get_settings()
    username = payload.username.strip().lower()
    user = db.scalar(select(StaffUser).where(StaffUser.username == username))
    now = datetime.now(timezone.utc)
    if user is not None and user.locked_until is not None:
        locked_until = user.locked_until
        if locked_until.tzinfo is None:
            locked_until = locked_until.replace(tzinfo=timezone.utc)
        if locked_until > now:
            audit(db, username, "login_locked", request)
            db.commit()
            raise HTTPException(status_code=429, detail="Account temporarily locked")
    if user is None or not user.is_active or not verify_password(payload.password, user.password_hash):
        if user is not None:
            user.failed_login_attempts += 1
            if user.failed_login_attempts >= settings.failed_login_limit:
                user.failed_login_attempts = 0
                user.locked_until = now + timedelta(minutes=settings.lockout_minutes)
        audit(db, username, "login_failed", request)
        db.commit()
        raise HTTPException(status_code=401, detail="Login yoki parol noto‘g‘ri")
    user.failed_login_attempts = 0
    user.locked_until = None
    audit(db, username, "login_succeeded", request)
    db.commit()
    db.refresh(user)
    return TokenRead(
        access_token=create_access_token(user.username, user.role),
        expires_in=settings.access_token_minutes * 60,
        user=user,
    )


@router.get("/me", response_model=UserRead)
def me(user: StaffUser = Depends(current_user)):
    return user


@router.post("/logout")
def logout(request: Request, user: StaffUser = Depends(current_user),
           db: Session = Depends(get_db)):
    # Access tokens are short-lived and stateless; the client discards the token.
    audit(db, user.username, "logout", request)
    db.commit()
    return {"ok": True, "message": "Token client tomonidan o‘chirildi"}


@router.get("/users", response_model=list[UserRead])
def list_users(db: Session = Depends(get_db), _actor: StaffUser = Depends(require_superadmin)):
    return list(db.scalars(select(StaffUser).order_by(StaffUser.id)).all())


@router.post("/users/admin", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def create_admin(payload: CreateAdminRequest, request: Request, db: Session = Depends(get_db),
                 actor: StaffUser = Depends(require_superadmin)):
    username = payload.username.strip().lower()
    if db.scalar(select(StaffUser).where(StaffUser.username == username)):
        raise HTTPException(status_code=409, detail="Bu login band")
    user = StaffUser(
        username=username, full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password), role=Role.ADMIN.value,
    )
    db.add(user)
    audit(db, actor.username, "admin_created", request, f"created={username}")
    db.commit()
    db.refresh(user)
    return user


@router.get("/audit")
def list_audit(db: Session = Depends(get_db), _actor: StaffUser = Depends(require_superadmin)):
    rows = db.scalars(select(AuthAuditLog).order_by(AuthAuditLog.id.desc()).limit(200)).all()
    return [{"id": x.id, "username": x.username, "action": x.action,
             "ip_address": x.ip_address, "created_at": x.created_at.isoformat(),
             "details": x.details} for x in rows]
