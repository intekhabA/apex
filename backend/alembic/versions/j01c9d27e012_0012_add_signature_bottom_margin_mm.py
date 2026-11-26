"""0012_add_signature_bottom_margin_mm

Revision ID: j01c9d27e012
Revises: 7a8e91d05b32
Create Date: 2026-11-26 22:54:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'j01c9d27e012'
down_revision: Union[str, None] = '7a8e91d05b32'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    columns = [col['name'] for col in inspector.get_columns('laboratory_settings')]
    if 'signature_bottom_margin_mm' not in columns:
        op.add_column(
            'laboratory_settings',
            sa.Column('signature_bottom_margin_mm', sa.Integer(), server_default='6', default=6, nullable=True)
        )


def downgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    columns = [col['name'] for col in inspector.get_columns('laboratory_settings')]
    if 'signature_bottom_margin_mm' in columns:
        op.drop_column('laboratory_settings', 'signature_bottom_margin_mm')
