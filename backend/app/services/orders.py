from decimal import Decimal
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.models import Customer, InventoryLedger, LedgerType, Order, OrderItem, OrderStatus, Product
from app.schemas.domain import OrderCreate


def create_order(db: Session, payload: OrderCreate) -> Order:
    customer = db.get(Customer, payload.customer_id)
    if not customer or customer.is_deleted:
        raise HTTPException(status_code=404, detail="Customer not found")

    product_ids = [item.product_id for item in payload.items]
    products = {p.id: p for p in db.scalars(select(Product).where(Product.id.in_(product_ids), Product.is_deleted.is_(False))).all()}
    if len(products) != len(set(product_ids)):
        raise HTTPException(status_code=404, detail="One or more products were not found")

    order = Order(customer_id=payload.customer_id, status=OrderStatus.CONFIRMED, total_amount=Decimal("0.00"))
    total = Decimal("0.00")
    for item in payload.items:
        product = products[item.product_id]
        if product.quantity_in_stock < item.quantity:
            raise HTTPException(status_code=409, detail=f"Insufficient stock for SKU {product.sku}")
        subtotal = product.price * item.quantity
        product.quantity_in_stock -= item.quantity
        order.items.append(OrderItem(product_id=product.id, quantity=item.quantity, unit_price=product.price, subtotal=subtotal))
        db.add(InventoryLedger(product_id=product.id, change_type=LedgerType.ORDER_ALLOCATION, quantity_delta=-item.quantity, reference="order:create", note=f"Allocated to order"))
        total += subtotal

    order.total_amount = total
    db.add(order)
    db.flush()
    for ledger in db.query(InventoryLedger).filter(InventoryLedger.reference == "order:create").all():
        ledger.reference = f"order:{order.id}"
    db.commit()
    return db.scalars(select(Order).options(selectinload(Order.items)).where(Order.id == order.id)).one()


def cancel_order(db: Session, order_id: int) -> Order:
    order = db.scalars(select(Order).options(selectinload(Order.items)).where(Order.id == order_id)).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status == OrderStatus.CANCELLED:
        return order
    if order.status in {OrderStatus.SHIPPED, OrderStatus.DELIVERED}:
        raise HTTPException(status_code=409, detail="Shipped or delivered orders cannot be cancelled")
    for item in order.items:
        product = db.get(Product, item.product_id)
        if product:
            product.quantity_in_stock += item.quantity
            db.add(InventoryLedger(product_id=product.id, change_type=LedgerType.ORDER_CANCELLATION, quantity_delta=item.quantity, reference=f"order:{order.id}", note="Stock restored on cancellation"))
    order.status = OrderStatus.CANCELLED
    db.commit()
    return db.scalars(select(Order).options(selectinload(Order.items)).where(Order.id == order.id)).one()
