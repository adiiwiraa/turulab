from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

ALLOWED_PROGRAMS = (
    "S1 Sistem Informasi",
    "S1 Informatika",
    "S1 Sains Data",
    "D3 Sistem Informasi",
)

ALLOWED_GENDERS = ("Laki-laki", "Perempuan")

ProgramType = Literal[
    "S1 Sistem Informasi",
    "S1 Informatika",
    "S1 Sains Data",
    "D3 Sistem Informasi",
]
GenderType = Literal["Laki-laki", "Perempuan"]


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=150)
    nim: str | None = Field(default=None, max_length=32)
    jenis_kelamin: GenderType
    angkatan: str = Field(pattern=r"^20[1-3][0-9]$")
    program_studi: ProgramType
    no_telepon: str | None = Field(default=None, max_length=30)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()

    @field_validator("full_name", "nim", "no_telepon")
    @classmethod
    def strip_strings(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class ProfileUpdateRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=150)
    nim: str | None = Field(default=None, max_length=32)
    jenis_kelamin: GenderType | None = None
    angkatan: str | None = Field(default=None, pattern=r"^20[1-3][0-9]$")
    program_studi: ProgramType | None = None
    no_telepon: str | None = Field(default=None, max_length=30)

    @field_validator("full_name", "nim", "no_telepon")
    @classmethod
    def strip_strings(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    full_name: str
    nim: str | None = None
    jenis_kelamin: str | None = None
    angkatan: str | None = None
    program_studi: str | None = None
    no_telepon: str | None = None
    role: str
    created_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
