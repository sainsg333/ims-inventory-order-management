from typing import Any
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session


def paginate(db: Session, stmt, page: int, size: int) -> tuple[list[Any], int]:
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    rows = db.scalars(stmt.offset((page - 1) * size).limit(size)).all()
    return rows, total


def search_clause(model, q: str | None, fields: list[str]):
    if not q:
        return None
    pattern = f"%{q}%"
    return or_(*(getattr(model, field).ilike(pattern) for field in fields))
