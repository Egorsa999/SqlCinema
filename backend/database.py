"""PostgreSQL connection pool and small query helpers.

All queries in this project use parameterized statements (psycopg2's %s
placeholder substitution). Never use f-strings or string concatenation
to build SQL with user input.
"""
from contextlib import contextmanager
from typing import Any, Iterable

import psycopg2
import psycopg2.extras
from psycopg2 import pool

from config import settings


_pool: pool.ThreadedConnectionPool | None = None


def init_pool(minconn: int = 1, maxconn: int = 10) -> None:
    global _pool
    if _pool is None:
        _pool = pool.ThreadedConnectionPool(
            minconn, maxconn, dsn=settings.database_url
        )


def close_pool() -> None:
    global _pool
    if _pool is not None:
        _pool.closeall()
        _pool = None


@contextmanager
def get_conn():
    if _pool is None:
        init_pool()
    assert _pool is not None
    conn = _pool.getconn()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        _pool.putconn(conn)


@contextmanager
def get_cursor(dict_cursor: bool = True):
    with get_conn() as conn:
        cursor_factory = (
            psycopg2.extras.RealDictCursor if dict_cursor else None
        )
        cur = conn.cursor(cursor_factory=cursor_factory)
        try:
            yield cur
        finally:
            cur.close()


def fetch_all(query: str, params: Iterable[Any] | None = None) -> list[dict]:
    with get_cursor() as cur:
        cur.execute(query, params or ())
        rows = cur.fetchall()
        return [dict(r) for r in rows]


def fetch_one(query: str, params: Iterable[Any] | None = None) -> dict | None:
    with get_cursor() as cur:
        cur.execute(query, params or ())
        row = cur.fetchone()
        return dict(row) if row else None


def execute(query: str, params: Iterable[Any] | None = None) -> int:
    """Execute a write statement. Returns affected row count."""
    with get_cursor() as cur:
        cur.execute(query, params or ())
        return cur.rowcount


def execute_returning(query: str, params: Iterable[Any] | None = None) -> dict | None:
    with get_cursor() as cur:
        cur.execute(query, params or ())
        row = cur.fetchone()
        return dict(row) if row else None
