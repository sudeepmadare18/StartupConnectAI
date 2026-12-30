
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl


class BusinessProfileCreate(BaseModel):
    business_name: str = Field(min_length=2, max_length=200)
    business_type: str = Field(min_length=2, max_length=100)
    industry: str = Field(min_length=2, max_length=150)
    description: str = Field(min_length=20, max_length=5000)

    website: HttpUrl | None = None

    location: str = Field(min_length=2, max_length=200)

    contact_email: EmailStr | None = None
    contact_phone: str | None = Field(default=None, max_length=20)


class BusinessProfileUpdate(BaseModel):
    business_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=200,
    )

    business_type: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )

    industry: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    description: str | None = Field(
        default=None,
        min_length=20,
        max_length=5000,
    )

    website: HttpUrl | None = None

    location: str | None = Field(
        default=None,
        min_length=2,
        max_length=200,
    )

    contact_email: EmailStr | None = None
    contact_phone: str | None = Field(default=None, max_length=20)


class BusinessProfileResponse(BaseModel):
    id: str
    owner_id: str
    business_name: str
    business_type: str
    industry: str
    description: str
    website: HttpUrl | None
    location: str
    contact_email: EmailStr | None
    contact_phone: str | None
    is_verified: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
