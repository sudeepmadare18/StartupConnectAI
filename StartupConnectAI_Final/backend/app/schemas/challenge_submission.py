from datetime import datetime
from typing import Optional, Literal

from pydantic import (
    AliasPath,
    BaseModel,
    ConfigDict,
    Field,
)


SubmissionStatus = Literal[
    "submitted",
    "under_review",
    "accepted",
    "rejected",
]


class ChallengeSubmissionCreate(BaseModel):
    challenge_id: int = Field(..., gt=0)
    proposal_title: str = Field(..., min_length=5, max_length=200)
    solution_description: str = Field(..., min_length=20)
    proposed_timeline: Optional[str] = None
    proposed_budget: Optional[str] = None
    additional_notes: Optional[str] = None


class ChallengeSubmissionReview(BaseModel):
    status: Literal[
        "under_review",
        "accepted",
        "rejected",
    ]
    association_feedback: Optional[str] = None


class ChallengeSubmissionResponse(BaseModel):
    id: int
    challenge_id: int

    # Readable information from existing related records.
    challenge_title: str = Field(
        validation_alias=AliasPath("challenge", "title")
    )
    business_name: str = Field(
        validation_alias=AliasPath("business_profile", "business_name")
    )

    business_profile_id: str
    proposal_title: str
    solution_description: str
    proposed_timeline: Optional[str]
    proposed_budget: Optional[str]
    additional_notes: Optional[str]
    status: str
    association_feedback: Optional[str]
    reviewed_at: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)