"""0013_add_lab_quotas

Revision ID: k12d0e38f013
Revises: j01c9d27e012
Create Date: 2026-11-30 11:55:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'k12d0e38f013'
down_revision: Union[str, None] = 'j01c9d27e012'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    columns = [col['name'] for col in inspector.get_columns('laboratories')]
    if 'max_users' not in columns:
        op.add_column(
            'laboratories',
            sa.Column('max_users', sa.Integer(), server_default='4', nullable=False)
        )
    if 'max_reports' not in columns:
        op.add_column(
            'laboratories',
            sa.Column('max_reports', sa.Integer(), server_default='500', nullable=False)
        )


def downgrade() -> None:
    conn = op.get_bind()
    inspector = sa.inspect(conn)
    columns = [col['name'] for col in inspector.get_columns('laboratories')]
    if 'max_reports' in columns:
        op.drop_column('laboratories', 'max_reports')
    if 'max_users' in columns:
        op.drop_column('laboratories', 'max_users')
