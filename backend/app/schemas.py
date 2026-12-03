
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Literal

# Data received during registration
class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


# Data returned after registration
class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str
    is_active: bool
    

# Data received during login
class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Data returned after login
class TokenResponse(BaseModel):
    access_token: str
    token_type: str


# Data received when creating a ticket
class TicketCreate(BaseModel):
    title: str = Field(min_length=5, max_length=200)
    description: str = Field(min_length=10)
    priority: str = Field(default="medium")


# Data returned after creating or viewing a ticket
class TicketResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str
    status: str
    priority: str
    user_id: int


# Data received when updating a ticket
class TicketUpdate(BaseModel):
    status: Literal["open", "in_progress", "resolved", "closed"] | None = None
    priority: Literal["low", "medium", "high"] | None = None