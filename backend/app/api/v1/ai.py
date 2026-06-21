from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database.session import get_db
from app.dependencies.auth import require_roles
from app.models import Product, Role
from app.schemas.common import ApiResponse

router = APIRouter(prefix="/ai", tags=["ai"])


class DescriptionRequest(BaseModel):
    name: str
    category: str
    keywords: list[str] = []


@router.post("/product-insights", response_model=ApiResponse[dict])
def product_insights(db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    products = db.scalars(select(Product).where(Product.is_deleted.is_(False))).all()
    low = [p for p in products if p.quantity_in_stock <= p.reorder_threshold]
    health = 100 if not products else round(100 - (len(low) / len(products) * 45), 2)
    return ApiResponse(message="Inventory insights generated", data={"inventory_health_score": health, "low_stock_recommendations": [{"sku": p.sku, "recommended_reorder_quantity": max(p.reorder_threshold * 2 - p.quantity_in_stock, 1)} for p in low], "restocking_suggestions": [f"Prioritize {p.name} ({p.sku})" for p in low[:5]]})


@router.post("/forecast", response_model=ApiResponse[dict])
def forecast(db: Session = Depends(get_db), _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    products = db.scalars(select(Product).where(Product.is_deleted.is_(False), Product.quantity_in_stock <= Product.reorder_threshold * 2)).all()
    return ApiResponse(message="Forecast generated", data={"predicted_stockout_products": [{"id": p.id, "sku": p.sku, "risk": "high" if p.quantity_in_stock <= p.reorder_threshold else "medium"} for p in products], "recommendations": ["Review supplier lead times weekly", "Create reorder rules for high velocity SKUs"]})


@router.post("/generate-description", response_model=ApiResponse[dict])
def generate_description(payload: DescriptionRequest, _=Depends(require_roles(Role.ADMIN, Role.MANAGER))):
    keywords = ", ".join(payload.keywords[:5]) or "reliable, business-ready"
    description = f"{payload.name} is a {payload.category} product designed for {keywords} inventory workflows."
    return ApiResponse(message="Description generated", data={"provider": "local-template", "description": description})
