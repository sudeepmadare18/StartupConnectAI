
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, ConfigDict, Field


MembershipStatus = Literal[
    "pending",
    "active",
    "rejected",
    "suspended",
]

CompanyResponseStatus = Literal[
    "pending",
    "accepted",
    "declined",
]


class BusinessProfileSummary(BaseModel):
    id: str
    business_name: str
    business_type: str
    industry: str
    description: str
    website: Optional[str] = None
    location: str
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    is_verified: bool
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class AssociationSummary(BaseModel):
    id: int
    association_name: str
    industry_sector: str
    city: str
    state: str
    country: str
    is_verified: bool

    model_config = ConfigDict(from_attributes=True)


class MemberCompanyCreate(BaseModel):
    business_profile_id: str = Field(
        ...,
        min_length=36,
        max_length=36,
    )

    notes: Optional[str] = None


class MemberCompanyUpdate(BaseModel):
    membership_status: MembershipStatus
    notes: Optional[str] = None


class CompanyMembershipResponse(BaseModel):
    company_response: Literal["accepted", "declined"]


class MemberCompanyResponse(BaseModel):
    id: int
    association_id: int
    business_profile_id: str

    # Related organization summaries.
    business_profile: BusinessProfileSummary
    association: Optional[AssociationSummary] = None

    request_origin: Literal["association_invitation", "company_request"]
    membership_status: MembershipStatus
    company_response: CompanyResponseStatus

    notes: Optional[str]
    responded_at: Optional[datetime]

    joined_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
