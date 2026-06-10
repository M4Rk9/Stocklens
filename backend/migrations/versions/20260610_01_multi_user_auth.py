"""Create multi-user trading schema."""
from alembic import op
import sqlalchemy as sa

revision = "20260610_01"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table("users", sa.Column("id", sa.Integer(), primary_key=True),
                    sa.Column("email", sa.String(320), nullable=False),
                    sa.Column("display_name", sa.String(80), nullable=False),
                    sa.Column("password_hash", sa.String(255), nullable=False),
                    sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
                    sa.UniqueConstraint("email"))
    op.create_index("ix_users_email", "users", ["email"], unique=True)
    op.create_table("user_accounts", sa.Column("id", sa.Integer(), primary_key=True),
                    sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
                    sa.Column("cash_balance", sa.Float(), nullable=False),
                    sa.Column("realized_profit_loss", sa.Float(), nullable=False),
                    sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
                    sa.UniqueConstraint("user_id"))
    op.create_table("user_holdings", sa.Column("id", sa.Integer(), primary_key=True),
                    sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
                    sa.Column("symbol", sa.String(20), nullable=False), sa.Column("quantity", sa.Float(), nullable=False),
                    sa.Column("average_price", sa.Float(), nullable=False),
                    sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
                    sa.UniqueConstraint("user_id", "symbol", name="uq_user_holding_symbol"))
    op.create_table("user_trades", sa.Column("id", sa.Integer(), primary_key=True),
                    sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
                    sa.Column("side", sa.String(4), nullable=False), sa.Column("symbol", sa.String(20), nullable=False),
                    sa.Column("quantity", sa.Float(), nullable=False), sa.Column("execution_price", sa.Float(), nullable=False),
                    sa.Column("total_amount", sa.Float(), nullable=False), sa.Column("realized_profit_loss", sa.Float(), nullable=False),
                    sa.Column("executed_at", sa.DateTime(), server_default=sa.func.now(), nullable=False))
    op.create_table("user_watchlist_items", sa.Column("id", sa.Integer(), primary_key=True),
                    sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
                    sa.Column("symbol", sa.String(20), nullable=False),
                    sa.Column("added_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
                    sa.UniqueConstraint("user_id", "symbol", name="uq_user_watchlist_symbol"))


def downgrade():
    op.drop_table("user_watchlist_items")
    op.drop_table("user_trades")
    op.drop_table("user_holdings")
    op.drop_table("user_accounts")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
