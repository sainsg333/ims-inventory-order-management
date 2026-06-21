from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.database.session import get_db
from app.dependencies.auth import require_roles
from app.models import Order, Role
from app.repositories.base import paginate
from app.schemas.common import ApiResponse, Page
from app.schemas.domain import OrderCreate, OrderRead
from app.services.orders import cancel_order, create_order

router = APIRouter(prefix="/orders", tags=["orders"])


@router.get("", response_model=ApiResponse[Page[OrderRead]])
def list_orders(page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=100), db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER, Role.VIEWER))):
    stmt = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc())
    items, total = paginate(db, stmt, page, size)
    return ApiResponse(message="Orders retrieved", data=Page(items=items, total=total, page=page, size=size))


@router.post("", response_model=ApiResponse[OrderRead], status_code=201)
def place_order(payload: OrderCreate, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    return ApiResponse(message="Order created", data=create_order(db, payload))


@router.post("/{order_id}/cancel", response_model=ApiResponse[OrderRead])
def cancel(order_id: int, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    return ApiResponse(message="Order cancelled", data=cancel_order(db, order_id))
