from pydantic import BaseModel, EmailStr
from typing import Optional, List

class LoginRequest(BaseModel):
    email: str
    password: Optional[str] = "pharmalead2026"
    role: Optional[str] = None

class UserProfile(BaseModel):
    id: int
    name: str
    email: str
    role: str
    title: str
    territory: str
    employee_code: str
    phone: str
    avatar: Optional[str] = None
    permissions: List[str] = []

class LoginResponse(BaseModel):
    token: str
    user: UserProfile
    message: str

class SendOtpRequest(BaseModel):
    email: str
    userName: Optional[str] = None

class SendOtpResponse(BaseModel):
    success: bool
    message: str
    email: str
    expires_in_seconds: int = 300
    delivery_method: str = "smtp" # "smtp" or "console_fallback"
    dev_otp: Optional[str] = None

class VerifyOtpRequest(BaseModel):
    email: str
    otp: str

class VerifyOtpResponse(BaseModel):
    verified: bool
    message: str
    email: str
