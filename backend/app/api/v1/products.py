from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import asc, desc, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.dependencies.auth import require_roles
from app.models import InventoryLedger, LedgerType, Product, Role
from app.repositories.base import paginate, search_clause
from app.schemas.common import ApiResponse, Page
from app.schemas.domain import ProductCreate, ProductRead, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=ApiResponse[Page[ProductRead]])
def list_products(q: str | None = None, category: str | None = None, sort: str = "created_at", direction: str = "desc", page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=100), db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER, Role.VIEWER))):
    stmt = select(Product).where(Product.is_deleted.is_(False))
    clause = search_clause(Product, q, ["name", "sku", "category"])
    if clause is not None:
        stmt = stmt.where(clause)
    if category:
        stmt = stmt.where(Product.category == category)
    order_col = getattr(Product, sort, Product.created_at)
    stmt = stmt.order_by(desc(order_col) if direction == "desc" else asc(order_col))
    items, total = paginate(db, stmt, page, size)
    return ApiResponse(message="Products retrieved", data=Page(items=items, total=total, page=page, size=size))


@router.post("", response_model=ApiResponse[ProductRead], status_code=201)
def create_product(payload: ProductCreate, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    product = Product(**payload.model_dump())
    db.add(product)
    try:
        db.flush()
        db.add(InventoryLedger(product_id=product.id, change_type=LedgerType.STOCK_ADDED, quantity_delta=product.quantity_in_stock, reference="product:create", note="Initial stock"))
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="SKU already exists") from exc
    db.refresh(product)
    return ApiResponse(message="Product created", data=product)


@router.get("/{product_id}", response_model=ApiResponse[ProductRead])
def get_product(product_id: int, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER, Role.VIEWER))):
    product = db.get(Product, product_id)
    if not product or product.is_deleted:
        raise HTTPException(status_code=404, detail="Product not found")
    return ApiResponse(message="Product retrieved", data=product)


@router.patch("/{product_id}", response_model=ApiResponse[ProductRead])
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    product = db.get(Product, product_id)
    if not product or product.is_deleted:
        raise HTTPException(status_code=404, detail="Product not found")
    old_qty = product.quantity_in_stock
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, key, value)
    if product.quantity_in_stock != old_qty:
        delta = product.quantity_in_stock - old_qty
        db.add(InventoryLedger(product_id=product.id, change_type=LedgerType.STOCK_ADDED if delta > 0 else LedgerType.STOCK_REMOVED, quantity_delta=delta, reference="product:update", note="Manual stock adjustment"))
    db.commit()
    db.refresh(product)
    return ApiResponse(message="Product updated", data=product)


@router.delete("/{product_id}", response_model=ApiResponse[dict])
def delete_product(product_id: int, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN))):
    product = db.get(Product, product_id)
    if not product or product.is_deleted:
        raise HTTPException(status_code=404, detail="Product not found")
    product.is_deleted = True
    db.commit()
    return ApiResponse(message="Product deleted", data={"id": product_id})
