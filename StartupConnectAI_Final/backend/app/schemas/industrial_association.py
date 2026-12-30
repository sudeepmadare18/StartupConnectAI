
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class IndustrialAssociationCreate(BaseModel):
    association_name: str = Field(
        ...,
        min_length=3,
        max_length=200,
    )

    registration_number: str = Field(
        ...,
        min_length=3,
        max_length=100,
    )

    industry_sector: str = Field(
        ...,
        min_length=2,
        max_length=150,
    )

    description: Optional[str] = None
    address: Optional[str] = Field(default=None, max_length=300)

    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    country: str = Field(default="India", max_length=100)

    contact_email: EmailStr
    contact_phone: Optional[str] = Field(default=None, max_length=20)
    website: Optional[str] = Field(default=None, max_length=255)


class IndustrialAssociationUpdate(BaseModel):
    association_name: Optional[str] = Field(
        default=None,
        min_length=3,
        max_length=200,
    )

    industry_sector: Optional[str] = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    description: Optional[str] = None
    address: Optional[str] = Field(default=None, max_length=300)
    city: Optional[str] = Field(default=None, min_length=2, max_length=100)
    state: Optional[str] = Field(default=None, min_length=2, max_length=100)
    country: Optional[str] = Field(default=None, max_length=100)
    contact_email: Optional[EmailStr] = None
    contact_phone: Optional[str] = Field(default=None, max_length=20)
    website: Optional[str] = Field(default=None, max_length=255)


class IndustrialAssociationResponse(BaseModel):
    id: int
    owner_id: str

    association_name: str
    registration_number: str
    industry_sector: str

    description: Optional[str]
    address: Optional[str]
    city: str
    state: str
    country: str

    contact_email: EmailStr
    contact_phone: Optional[str]
    website: Optional[str]

    is_verified: bool
    is_active: bool

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
