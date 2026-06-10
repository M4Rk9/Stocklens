"""Add indexes for user-scoped queries."""
from alembic import op

revision = "20260610_02"
down_revision = "20260610_01"
branch_labels = None
depends_on = None


def upgrade():
    op.create_index("ix_user_accounts_user_id", "user_accounts", ["user_id"], unique=True)
    op.create_index("ix_user_holdings_symbol", "user_holdings", ["symbol"])
    op.create_index("ix_user_holdings_user_id", "user_holdings", ["user_id"])
    op.create_index("ix_user_trades_executed_at", "user_trades", ["executed_at"])
    op.create_index("ix_user_trades_side", "user_trades", ["side"])
    op.create_index("ix_user_trades_symbol", "user_trades", ["symbol"])
    op.create_index("ix_user_trades_user_id", "user_trades", ["user_id"])
    op.create_index("ix_user_watchlist_items_symbol", "user_watchlist_items", ["symbol"])
    op.create_index("ix_user_watchlist_items_user_id", "user_watchlist_items", ["user_id"])


def downgrade():
    op.drop_index("ix_user_watchlist_items_user_id", table_name="user_watchlist_items")
    op.drop_index("ix_user_watchlist_items_symbol", table_name="user_watchlist_items")
    op.drop_index("ix_user_trades_user_id", table_name="user_trades")
    op.drop_index("ix_user_trades_symbol", table_name="user_trades")
    op.drop_index("ix_user_trades_side", table_name="user_trades")
    op.drop_index("ix_user_trades_executed_at", table_name="user_trades")
    op.drop_index("ix_user_holdings_user_id", table_name="user_holdings")
    op.drop_index("ix_user_holdings_symbol", table_name="user_holdings")
    op.drop_index("ix_user_accounts_user_id", table_name="user_accounts")
