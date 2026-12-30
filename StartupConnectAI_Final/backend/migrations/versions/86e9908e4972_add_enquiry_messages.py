"""add enquiry messages

Revision ID: 86e9908e4972
Revises: 09ee3263d2f7
Create Date: 2026-12-26
"""
from alembic import op
import sqlalchemy as sa

revision = "86e9908e4972"
down_revision = "09ee3263d2f7"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "enquiry_messages",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("enquiry_id", sa.String(length=36), nullable=False),
        sa.Column("sender_id", sa.String(length=36), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["enquiry_id"], ["customer_enquiries.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["sender_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_enquiry_messages_enquiry_id", "enquiry_messages", ["enquiry_id"], unique=False)
    op.create_index("ix_enquiry_messages_sender_id", "enquiry_messages", ["sender_id"], unique=False)
    op.create_index("ix_enquiry_messages_created_at", "enquiry_messages", ["created_at"], unique=False)


def downgrade():
    op.drop_index("ix_enquiry_messages_created_at", table_name="enquiry_messages")
    op.drop_index("ix_enquiry_messages_sender_id", table_name="enquiry_messages")
    op.drop_index("ix_enquiry_messages_enquiry_id", table_name="enquiry_messages")
    op.drop_table("enquiry_messages")
