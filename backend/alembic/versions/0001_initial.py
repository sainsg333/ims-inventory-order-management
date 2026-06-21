"""initial schema

Revision ID: 0001_initial
Revises:
Create Date: 2026-06-21
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision = "0001_initial"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    role = postgresql.ENUM("ADMIN", "MANAGER", "VIEWER", name="role", create_type=False)
    order_status = postgresql.ENUM("PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", name="orderstatus", create_type=False)
    ledger_type = postgresql.ENUM("STOCK_ADDED", "STOCK_REMOVED", "ORDER_ALLOCATION", "ORDER_CANCELLATION", name="ledgertype", create_type=False)
    role.create(op.get_bind(), checkfirst=True)
    order_status.create(op.get_bind(), checkfirst=True)
    ledger_type.create(op.get_bind(), checkfirst=True)
    op.create_table("users", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("email", sa.String(255), nullable=False), sa.Column("hashed_password", sa.String(255), nullable=False), sa.Column("full_name", sa.String(255), nullable=False), sa.Column("role", role, nullable=False), sa.Column("is_active", sa.Boolean(), nullable=False), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.UniqueConstraint("email"))
    op.create_table("products", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("name", sa.String(255), nullable=False), sa.Column("sku", sa.String(80), nullable=False), sa.Column("description", sa.Text()), sa.Column("price", sa.Numeric(12, 2), nullable=False), sa.Column("quantity_in_stock", sa.Integer(), nullable=False), sa.Column("reorder_threshold", sa.Integer(), nullable=False), sa.Column("category", sa.String(120), nullable=False), sa.Column("is_deleted", sa.Boolean(), nullable=False), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.UniqueConstraint("sku", name="uq_products_sku"))
    op.create_table("customers", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("full_name", sa.String(255), nullable=False), sa.Column("email", sa.String(255), nullable=False), sa.Column("phone", sa.String(40)), sa.Column("address", sa.Text()), sa.Column("is_deleted", sa.Boolean(), nullable=False), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.UniqueConstraint("email", name="uq_customers_email"))
    op.create_table("orders", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("customer_id", sa.Integer(), sa.ForeignKey("customers.id"), nullable=False), sa.Column("status", order_status, nullable=False), sa.Column("total_amount", sa.Numeric(12, 2), nullable=False), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()))
    op.create_table("order_items", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("order_id", sa.Integer(), sa.ForeignKey("orders.id", ondelete="CASCADE"), nullable=False), sa.Column("product_id", sa.Integer(), sa.ForeignKey("products.id"), nullable=False), sa.Column("quantity", sa.Integer(), nullable=False), sa.Column("unit_price", sa.Numeric(12, 2), nullable=False), sa.Column("subtotal", sa.Numeric(12, 2), nullable=False))
    op.create_table("inventory_ledger", sa.Column("id", sa.Integer(), primary_key=True), sa.Column("product_id", sa.Integer(), sa.ForeignKey("products.id"), nullable=False), sa.Column("change_type", ledger_type, nullable=False), sa.Column("quantity_delta", sa.Integer(), nullable=False), sa.Column("reference", sa.String(255)), sa.Column("note", sa.Text()), sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()), sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()))
    for table, col in [("users", "email"), ("products", "name"), ("products", "category"), ("products", "is_deleted"), ("customers", "email"), ("customers", "full_name"), ("customers", "is_deleted"), ("orders", "customer_id"), ("orders", "status"), ("order_items", "order_id"), ("order_items", "product_id"), ("inventory_ledger", "product_id"), ("inventory_ledger", "change_type")]:
        op.create_index(f"ix_{table}_{col}", table, [col])


def downgrade():
    for table in ["inventory_ledger", "order_items", "orders", "customers", "products", "users"]:
        op.drop_table(table)
    for name in ["ledgertype", "orderstatus", "role"]:
        sa.Enum(name=name).drop(op.get_bind(), checkfirst=True)
