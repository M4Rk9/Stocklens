from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "StockLens API"
    database_url: str = "sqlite:///./stocklens.db"
    cors_origins: str = "http://localhost:3000"
    cache_ttl_seconds: int = 300
    jwt_secret: str = "development-only-secret-change-before-public-deployment-64-chars"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 1440
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("database_url")
    @classmethod
    def normalize_database_url(cls, value: str) -> str:
        if value.startswith("postgres://"):
            return value.replace("postgres://", "postgresql+psycopg://", 1)
        if value.startswith("postgresql://") and "+" not in value.split("://", 1)[0]:
            return value.replace("postgresql://", "postgresql+psycopg://", 1)
        return value

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]


settings = Settings()
