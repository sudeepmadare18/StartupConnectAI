
"""create industrial associations table

Revision ID: 480cabbbb65c
Revises: b7c12553954c
Create Date: 2026-12-25 17:24:46.317132
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "480cabbbb65c"
down_revision: Union[str, Sequence[str], None] = "b7c12553954c"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "industrial_associations",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("owner_id", sa.String(length=36), nullable=False),
        sa.Column("association_name", sa.String(length=200), nullable=False),
        sa.Column("registration_number", sa.String(length=100), nullable=False),
        sa.Column("industry_sector", sa.String(length=150), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("address", sa.String(length=300), nullable=True),
        sa.Column("city", sa.String(length=100), nullable=False),
        sa.Column("state", sa.String(length=100), nullable=False),
        sa.Column("country", sa.String(length=100), nullable=False),
        sa.Column("contact_email", sa.String(length=255), nullable=False),
        sa.Column("contact_phone", sa.String(length=20), nullable=True),
        sa.Column("website", sa.String(length=255), nullable=True),
        sa.Column("is_verified", sa.Boolean(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["owner_id"],
            ["users.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        op.f("ix_industrial_associations_id"),
        "industrial_associations",
        ["id"],
        unique=False,
    )

    op.create_index(
        op.f("ix_industrial_associations_owner_id"),
        "industrial_associations",
        ["owner_id"],
        unique=True,
    )

    op.create_index(
        op.f("ix_industrial_associations_registration_number"),
        "industrial_associations",
        ["registration_number"],
        unique=True,
    )


def downgrade() -> None:
    op.drop_index(
        op.f("ix_industrial_associations_registration_number"),
        table_name="industrial_associations",
    )
    op.drop_index(
        op.f("ix_industrial_associations_owner_id"),
        table_name="industrial_associations",
    )
    op.drop_index(
        op.f("ix_industrial_associations_id"),
        table_name="industrial_associations",
    )
    op.drop_table("industrial_associations")
