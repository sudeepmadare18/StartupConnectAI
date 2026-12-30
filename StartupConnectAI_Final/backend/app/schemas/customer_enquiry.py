
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CustomerEnquiryCreate(BaseModel):
    listing_id: str = Field(min_length=36, max_length=36)
    subject: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=10, max_length=5000)


class CustomerEnquiryStatusUpdate(BaseModel):
    status: str = Field(
        pattern="^(pending|reviewed|responded|closed)$"
    )


class CustomerEnquiryResponse(BaseModel):
    id: str
    listing_id: str
    customer_id: str
    business_profile_id: str
    subject: str
    message: str
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
