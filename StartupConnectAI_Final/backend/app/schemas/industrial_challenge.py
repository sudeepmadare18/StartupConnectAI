
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, ConfigDict, Field


ChallengeStatus = Literal[
    "draft",
    "published",
    "closed",
    "completed",
]


class IndustrialChallengeCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    category: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=20)
    problem_statement: str = Field(..., min_length=20)
    expected_solution: Optional[str] = None
    required_skills: Optional[str] = None
    industry_sector: Optional[str] = None
    location: Optional[str] = None
    budget: Optional[str] = None
    deadline: Optional[datetime] = None


class IndustrialChallengeUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=5, max_length=200)
    category: Optional[str] = Field(None, min_length=2, max_length=100)
    description: Optional[str] = Field(None, min_length=20)
    problem_statement: Optional[str] = Field(None, min_length=20)
    expected_solution: Optional[str] = None
    required_skills: Optional[str] = None
    industry_sector: Optional[str] = None
    location: Optional[str] = None
    budget: Optional[str] = None
    deadline: Optional[datetime] = None


class IndustrialChallengeResponse(BaseModel):
    id: int
    association_id: int
    title: str
    category: str
    description: str
    problem_statement: str
    expected_solution: Optional[str]
    required_skills: Optional[str]
    industry_sector: Optional[str]
    location: Optional[str]
    budget: Optional[str]
    deadline: Optional[datetime]
    status: str
    is_published: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
