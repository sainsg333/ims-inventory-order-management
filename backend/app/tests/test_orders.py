def test_order_reduces_and_cancel_restores_stock(client, token):
    headers = {"Authorization": f"Bearer {token}"}
    created = client.post("/api/v1/orders", headers=headers, json={"customer_id": 1, "items": [{"product_id": 1, "quantity": 3}]})
    assert created.status_code == 201
    assert created.json()["data"]["total_amount"] == "30.00"

    product = client.get("/api/v1/products/1", headers=headers).json()["data"]
    assert product["quantity_in_stock"] == 2

    cancelled = client.post("/api/v1/orders/1/cancel", headers=headers)
    assert cancelled.status_code == 200
    assert cancelled.json()["data"]["status"] == "CANCELLED"

    restored = client.get("/api/v1/products/1", headers=headers).json()["data"]
    assert restored["quantity_in_stock"] == 5


def test_order_rejects_insufficient_stock(client, token):
    response = client.post("/api/v1/orders", headers={"Authorization": f"Bearer {token}"}, json={"customer_id": 1, "items": [{"product_id": 1, "quantity": 99}]})
    assert response.status_code == 409
