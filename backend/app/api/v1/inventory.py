from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.dependencies.auth import require_roles
from app.models import InventoryLedger, Role
from app.repositories.base import paginate
from app.schemas.common import ApiResponse, Page

router = APIRouter(prefix="/inventory", tags=["inventory"])


@router.get("/ledger", response_model=ApiResponse[Page[dict]])
def ledger(page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=100), db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER, Role.VIEWER))):
    items, total = paginate(db, select(InventoryLedger).order_by(InventoryLedger.created_at.desc()), page, size)
    data = [{"id": item.id, "product_id": item.product_id, "change_type": item.change_type, "quantity_delta": item.quantity_delta, "reference": item.reference, "created_at": item.created_at} for item in items]
    return ApiResponse(message="Inventory ledger retrieved", data=Page(items=data, total=total, page=page, size=size))
