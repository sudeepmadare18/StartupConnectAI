"""Add membership request origin.

Revision ID: d1f4b7a92c31
Revises: 86e9908e4972
Create Date: 2026-12-27
"""
from alembic import op
import sqlalchemy as sa

revision = "d1f4b7a92c31"
down_revision = "86e9908e4972"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "member_companies",
        sa.Column(
            "request_origin",
            sa.String(length=30),
            server_default="association_invitation",
            nullable=False,
        ),
    )
    op.create_index(
        "ix_member_companies_request_origin",
        "member_companies",
        ["request_origin"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_member_companies_request_origin", table_name="member_companies")
    op.drop_column("member_companies", "request_origin")
