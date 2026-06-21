import os
os.environ["DATABASE_URL"] = "sqlite+pysqlite:///:memory:"
os.environ["SECRET_KEY"] = "test-secret-key-for-local-tests"

import pytest
from fastapi.testclient import TestClient
from app.core.security import hash_password
from app.database.session import Base, SessionLocal, engine, get_db
from app.main import app
from app.models import Customer, Product, Role, User


@pytest.fixture()
def client():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    db.add_all([
        User(email="admin@example.com", full_name="Admin", role=Role.ADMIN, hashed_password=hash_password("TestPassword123!")),
        Product(name="Test Scanner", sku="TST-1", description="Scanner", price=10, quantity_in_stock=5, reorder_threshold=2, category="Hardware"),
        Customer(full_name="Test Customer", email="customer@test.local", phone="123", address="Street"),
    ])
    db.commit()
    db.close()
    try:
        yield TestClient(app)
    finally:
        Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def token(client):
    response = client.post("/api/v1/auth/login", json={"email": "admin@example.com", "password": "TestPassword123!"})
    return response.json()["data"]["access_token"]
