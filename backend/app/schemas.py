from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class WatchlistCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=20)


class WatchlistRead(BaseModel):
    id: int
    symbol: str
    addedAt: datetime
    model_config = ConfigDict(from_attributes=True)


class HoldingCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=20)
    quantity: float = Field(gt=0)
    averagePrice: float = Field(gt=0)


class OrderCreate(BaseModel):
    symbol: str = Field(min_length=1, max_length=20, pattern=r"^[A-Za-z.\-]+$")
    quantity: float = Field(gt=0, le=1_000_000)


class RegisterCreate(BaseModel):
    email: EmailStr
    displayName: str = Field(min_length=2, max_length=80)
    password: str = Field(min_length=8, max_length=128)


class LoginCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
