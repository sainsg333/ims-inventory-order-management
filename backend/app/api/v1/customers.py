from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.dependencies.auth import require_roles
from app.models import Customer, Role
from app.repositories.base import paginate, search_clause
from app.schemas.common import ApiResponse, Page
from app.schemas.domain import CustomerCreate, CustomerRead, CustomerUpdate

router = APIRouter(prefix="/customers", tags=["customers"])


@router.get("", response_model=ApiResponse[Page[CustomerRead]])
def list_customers(q: str | None = None, page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=100), db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER, Role.VIEWER))):
    stmt = select(Customer).where(Customer.is_deleted.is_(False)).order_by(Customer.created_at.desc())
    clause = search_clause(Customer, q, ["full_name", "email", "phone"])
    if clause is not None:
        stmt = stmt.where(clause)
    items, total = paginate(db, stmt, page, size)
    return ApiResponse(message="Customers retrieved", data=Page(items=items, total=total, page=page, size=size))


@router.post("", response_model=ApiResponse[CustomerRead], status_code=201)
def create_customer(payload: CustomerCreate, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    customer = Customer(**payload.model_dump())
    db.add(customer)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already exists") from exc
    db.refresh(customer)
    return ApiResponse(message="Customer created", data=customer)


@router.patch("/{customer_id}", response_model=ApiResponse[CustomerRead])
def update_customer(customer_id: int, payload: CustomerUpdate, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    customer = db.get(Customer, customer_id)
    if not customer or customer.is_deleted:
        raise HTTPException(status_code=404, detail="Customer not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(customer, key, value)
    db.commit()
    db.refresh(customer)
    return ApiResponse(message="Customer updated", data=customer)


@router.delete("/{customer_id}", response_model=ApiResponse[dict])
def delete_customer(customer_id: int, db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN))):
    customer = db.get(Customer, customer_id)
    if not customer or customer.is_deleted:
        raise HTTPException(status_code=404, detail="Customer not found")
    customer.is_deleted = True
    db.commit()
    return ApiResponse(message="Customer deleted", data={"id": customer_id})
