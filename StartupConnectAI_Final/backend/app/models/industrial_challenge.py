
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class IndustrialChallenge(Base):
    __tablename__ = "industrial_challenges"

    id = Column(Integer, primary_key=True, index=True)

    association_id = Column(
        Integer,
        ForeignKey("industrial_associations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    title = Column(String(200), nullable=False, index=True)

    category = Column(String(100), nullable=False, index=True)

    description = Column(Text, nullable=False)

    problem_statement = Column(Text, nullable=False)

    expected_solution = Column(Text, nullable=True)

    required_skills = Column(Text, nullable=True)

    industry_sector = Column(String(150), nullable=True, index=True)

    location = Column(String(200), nullable=True)

    budget = Column(String(100), nullable=True)

    deadline = Column(DateTime(timezone=True), nullable=True)

    status = Column(
        String(30),
        nullable=False,
        default="draft",
        server_default="draft",
        index=True,
    )

    is_published = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default="false",
        index=True,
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

    association = relationship(
        "IndustrialAssociation",
        foreign_keys=[association_id],
    )

    submissions = relationship(
        "ChallengeSubmission",
        back_populates="challenge",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        Index(
            "ix_industrial_challenges_association_status",
            "association_id",
            "status",
        ),
    )
