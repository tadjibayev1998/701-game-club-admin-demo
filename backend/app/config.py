from functools import lru_cache
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")
    database_url: str = "sqlite:///./701-auth.db"
    jwt_secret: str
    jwt_issuer: str = "701-game-club-admin"
    access_token_minutes: int = 15
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    bootstrap_admin_username: str | None = None
    bootstrap_admin_password: str | None = None
    bootstrap_superadmin_username: str | None = None
    bootstrap_superadmin_password: str | None = None
    failed_login_limit: int = 5
    lockout_minutes: int = 15

    @field_validator("jwt_secret")
    @classmethod
    def validate_secret(cls, value: str) -> str:
        if len(value) < 32:
            raise ValueError("JWT_SECRET must contain at least 32 characters")
        return value

    @property
    def allowed_origins(self) -> list[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
