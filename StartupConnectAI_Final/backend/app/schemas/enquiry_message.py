from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class EnquiryMessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


class EnquiryMessageResponse(BaseModel):
    id: str
    enquiry_id: str
    sender_id: str
    message: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
