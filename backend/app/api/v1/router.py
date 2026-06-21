from fastapi import APIRouter
from app.api.v1 import ai, auth, customers, dashboard, inventory, orders, products, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(products.router)
api_router.include_router(customers.router)
api_router.include_router(orders.router)
api_router.include_router(inventory.router)
api_router.include_router(dashboard.router)
api_router.include_router(ai.router)
