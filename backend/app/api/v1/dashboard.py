from sqlalchemy import func, select
from sqlalchemy.orm import Session
from fastapi import APIRouter, Depends
from app.database.session import get_db
from app.dependencies.auth import require_roles
from app.models import Customer, Order, OrderItem, Product, Role
from app.schemas.common import ApiResponse

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=ApiResponse[dict])
def summary(db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER, Role.VIEWER))):
    low_stock = db.scalars(select(Product).where(Product.is_deleted.is_(False), Product.quantity_in_stock <= Product.reorder_threshold).limit(10)).all()
    revenue = db.scalar(select(func.coalesce(func.sum(Order.total_amount), 0))) or 0
    top_products = db.execute(
        select(Product.name, func.sum(OrderItem.quantity).label("units"))
        .join(OrderItem, OrderItem.product_id == Product.id)
        .group_by(Product.id)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(5)
    ).all()
    return ApiResponse(
        message="Dashboard summary",
        data={
            "total_products": db.scalar(select(func.count()).select_from(Product).where(Product.is_deleted.is_(False))) or 0,
            "total_customers": db.scalar(select(func.count()).select_from(Customer).where(Customer.is_deleted.is_(False))) or 0,
            "total_orders": db.scalar(select(func.count()).select_from(Order)) or 0,
            "revenue": float(revenue),
            "low_stock_products": [{"id": p.id, "name": p.name, "sku": p.sku, "quantity_in_stock": p.quantity_in_stock, "reorder_threshold": p.reorder_threshold} for p in low_stock],
            "top_products": [{"name": row[0], "units": int(row[1])} for row in top_products],
            "monthly_orders": [],
            "inventory_trends": [],
        },
    )
