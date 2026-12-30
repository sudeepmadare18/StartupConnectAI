
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class ChallengeSubmission(Base):
    __tablename__ = "challenge_submissions"

    id = Column(Integer, primary_key=True, index=True)

    challenge_id = Column(
        Integer,
        ForeignKey("industrial_challenges.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    business_profile_id = Column(
        String(36),
        ForeignKey("business_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    proposal_title = Column(
        String(200),
        nullable=False,
    )

    solution_description = Column(
        Text,
        nullable=False,
    )

    proposed_timeline = Column(
        String(100),
        nullable=True,
    )

    proposed_budget = Column(
        String(100),
        nullable=True,
    )

    additional_notes = Column(
        Text,
        nullable=True,
    )

    status = Column(
        String(30),
        nullable=False,
        default="submitted",
        server_default="submitted",
        index=True,
    )

    association_feedback = Column(
        Text,
        nullable=True,
    )

    reviewed_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    challenge = relationship(
        "IndustrialChallenge",
        back_populates="submissions",
    )

    business_profile = relationship(
        "BusinessProfile",
        foreign_keys=[business_profile_id],
    )

    __table_args__ = (
        Index(
            "ix_challenge_submissions_challenge_business",
            "challenge_id",
            "business_profile_id",
        ),
    )
