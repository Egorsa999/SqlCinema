"""Admin-only endpoints: dashboard, CRUD for users / content / plans, raw DB browser."""
import re
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from database import execute, execute_returning, fetch_all, fetch_one
from models.schemas import (
    ContentCreate,
    ContentUpdate,
    PlanCreate,
    SqlQuery,
    UserUpdate,
)
from security import hash_password, require_admin


router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


# ---------- dashboard ----------
@router.get("/stats")
def stats():
    return {
        "users": (fetch_one("SELECT COUNT(*) AS c FROM users") or {}).get("c", 0),
        "active_users": (fetch_one("SELECT COUNT(*) AS c FROM users WHERE is_active = TRUE") or {}).get("c", 0),
        "active_subscriptions": (fetch_one("SELECT COUNT(*) AS c FROM v_active_subscriptions") or {}).get("c", 0),
        "content": (fetch_one("SELECT COUNT(*) AS c FROM media_content") or {}).get("c", 0),
        "movies": (fetch_one("SELECT COUNT(*) AS c FROM media_content WHERE content_type = 'movie'") or {}).get("c", 0),
        "series": (fetch_one("SELECT COUNT(*) AS c FROM media_content WHERE content_type = 'series'") or {}).get("c", 0),
        "transactions_today": (
            fetch_one("SELECT COUNT(*) AS c FROM transactions WHERE transaction_date::date = CURRENT_DATE") or {}
        ).get("c", 0),
        "revenue_total": (
            fetch_one("SELECT COALESCE(SUM(amount), 0) AS s FROM transactions WHERE status = 'completed'") or {}
        ).get("s", 0),
        "revenue_30d": (
            fetch_one(
                "SELECT COALESCE(SUM(amount), 0) AS s FROM transactions "
                "WHERE status = 'completed' AND transaction_date >= NOW() - INTERVAL '30 days'"
            ) or {}
        ).get("s", 0),
    }


# ---------- users ----------
@router.get("/users")
def list_users(q: Optional[str] = None, limit: int = Query(50, ge=1, le=200), offset: int = 0):
    where = "WHERE u.name ILIKE %s OR u.surname ILIKE %s OR u.email ILIKE %s" if q else ""
    params: list = ([f"%{q}%"] * 3) if q else []
    rows = fetch_all(
        f"""
        SELECT u.user_id, u.name, u.surname, u.email, u.country_id, u.is_active, u.is_admin, u.created_at,
               c.name AS country_name,
               (SELECT COUNT(*) FROM profiles p WHERE p.user_id = u.user_id) AS profile_count,
               (SELECT plan_name FROM v_active_subscriptions vas WHERE vas.user_id = u.user_id LIMIT 1) AS plan_name
          FROM users u
          JOIN countries c ON u.country_id = c.country_id
          {where}
         ORDER BY u.user_id
         LIMIT %s OFFSET %s
        """,
        params + [limit, offset],
    )
    total = (fetch_one(f"SELECT COUNT(*) AS c FROM users u {where}", params) or {}).get("c", 0)
    return {"items": rows, "total": total}


@router.get("/users/{user_id}")
def get_user(user_id: int):
    user = fetch_one(
        "SELECT user_id, name, surname, email, country_id, is_active, is_admin, created_at "
        "FROM users WHERE user_id = %s",
        (user_id,),
    )
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user["profiles"] = fetch_all(
        "SELECT profile_id, profile_name, is_child FROM profiles WHERE user_id = %s",
        (user_id,),
    )
    user["subscriptions"] = fetch_all(
        """
        SELECT us.subscription_id, us.plan_id, us.start_date, us.end_date, us.is_active,
               sp.plan_name, sp.price
          FROM user_subscriptions us
          JOIN subscription_plans sp ON us.plan_id = sp.plan_id
         WHERE us.user_id = %s
         ORDER BY us.start_date DESC
        """,
        (user_id,),
    )
    user["transactions"] = fetch_all(
        "SELECT transaction_id, plan_id, amount, transaction_date, status "
        "FROM transactions WHERE user_id = %s ORDER BY transaction_date DESC",
        (user_id,),
    )
    return user


@router.patch("/users/{user_id}")
def update_user(user_id: int, payload: UserUpdate):
    sets, params = [], []
    for field in ("name", "surname", "email", "country_id", "is_active", "is_admin"):
        value = getattr(payload, field)
        if value is not None:
            sets.append(f"{field} = %s")
            params.append(value)
    if not sets:
        return get_user(user_id)
    params.append(user_id)
    row = execute_returning(
        f"UPDATE users SET {', '.join(sets)} WHERE user_id = %s "
        "RETURNING user_id, name, surname, email, country_id, is_active, is_admin",
        params,
    )
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return row


@router.delete("/users/{user_id}", status_code=204)
def delete_user(user_id: int):
    try:
        # delete child profiles first to bypass the "last profile" trigger
        execute("DELETE FROM profiles WHERE user_id = %s", (user_id,))
        execute("DELETE FROM users WHERE user_id = %s", (user_id,))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# ---------- content ----------
@router.get("/content")
def list_content_admin(
    q: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    offset: int = 0,
):
    where = "WHERE title ILIKE %s" if q else ""
    params: list = [f"%{q}%"] if q else []
    rows = fetch_all(
        f"""
        SELECT mc.content_id, mc.title, mc.content_type, mc.release_year, mc.age_rating,
               mc.total_seasons, mc.poster_url,
               (SELECT COUNT(*) FROM seasons s WHERE s.content_id = mc.content_id) AS seasons_count,
               (SELECT COUNT(*) FROM episodes e
                  JOIN seasons s ON e.season_id = s.season_id
                  WHERE s.content_id = mc.content_id) AS episodes_count
          FROM media_content mc
          {where}
         ORDER BY mc.content_id DESC
         LIMIT %s OFFSET %s
        """,
        params + [limit, offset],
    )
    total = (fetch_one(f"SELECT COUNT(*) AS c FROM media_content {where}", params) or {}).get("c", 0)
    return {"items": rows, "total": total}


@router.post("/content", status_code=201)
def create_content(payload: ContentCreate):
    content = execute_returning(
        """
        INSERT INTO media_content (title, description, release_year, age_rating, total_seasons, content_type, poster_url, backdrop_url)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING content_id
        """,
        (
            payload.title,
            payload.description,
            payload.release_year,
            payload.age_rating,
            payload.total_seasons,
            payload.content_type,
            payload.poster_url,
            payload.backdrop_url,
        ),
    )
    assert content is not None
    content_id = content["content_id"]

    for gid in payload.genre_ids:
        execute(
            "INSERT INTO content_genres (content_id, genre_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (content_id, gid),
        )

    # auto-create first season + (movies) first episode
    season = execute_returning(
        "INSERT INTO seasons (content_id, season_number, title) VALUES (%s, 1, %s) RETURNING season_id",
        (content_id, "Feature Film" if payload.content_type == "movie" else "Season 1"),
    )
    assert season is not None
    if payload.content_type == "movie":
        execute(
            "INSERT INTO episodes (season_id, episode_number, title, duration_seconds) VALUES (%s, 1, %s, 0)",
            (season["season_id"], payload.title),
        )
    return {"content_id": content_id}


@router.patch("/content/{content_id}")
def update_content(content_id: int, payload: ContentUpdate):
    sets, params = [], []
    for field in ("title", "description", "release_year", "age_rating", "total_seasons", "content_type", "poster_url", "backdrop_url"):
        value = getattr(payload, field)
        if value is not None:
            sets.append(f"{field} = %s")
            params.append(value)
    if sets:
        params.append(content_id)
        execute(f"UPDATE media_content SET {', '.join(sets)} WHERE content_id = %s", params)

    if payload.genre_ids is not None:
        execute("DELETE FROM content_genres WHERE content_id = %s", (content_id,))
        for gid in payload.genre_ids:
            execute(
                "INSERT INTO content_genres (content_id, genre_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
                (content_id, gid),
            )
    return fetch_one("SELECT * FROM v_content_details WHERE content_id = %s", (content_id,))


@router.delete("/content/{content_id}", status_code=204)
def delete_content(content_id: int):
    execute("DELETE FROM media_content WHERE content_id = %s", (content_id,))


@router.post("/content/{content_id}/season")
def add_season(content_id: int, episodes_amount: int = Query(1, ge=1, le=50)):
    row = fetch_one("SELECT add_new_season(%s, %s) AS season_id", (content_id, episodes_amount))
    return {"season_id": row["season_id"] if row else None}


# ---------- plans ----------
@router.get("/plans")
def list_all_plans():
    return fetch_all("SELECT * FROM subscription_plans ORDER BY plan_id")


@router.post("/plans", status_code=201)
def create_plan(payload: PlanCreate):
    return execute_returning(
        """
        INSERT INTO subscription_plans (plan_name, price, max_resolution, max_screens, valid_from, valid_to)
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING *
        """,
        (
            payload.plan_name,
            payload.price,
            payload.max_resolution,
            payload.max_screens,
            payload.valid_from or date.today(),
            payload.valid_to,
        ),
    )


@router.delete("/plans/{plan_id}", status_code=204)
def deactivate_plan(plan_id: int):
    execute("UPDATE subscription_plans SET valid_to = CURRENT_DATE WHERE plan_id = %s", (plan_id,))


# ---------- transactions ----------
@router.get("/transactions")
def list_all_transactions(
    status_filter: Optional[str] = None,
    user_id: Optional[int] = None,
    limit: int = Query(100, ge=1, le=500),
    offset: int = 0,
):
    where, params = [], []
    if status_filter:
        where.append("t.status = %s")
        params.append(status_filter)
    if user_id is not None:
        where.append("t.user_id = %s")
        params.append(user_id)
    where_sql = ("WHERE " + " AND ".join(where)) if where else ""
    rows = fetch_all(
        f"""
        SELECT t.*, u.email, sp.plan_name
          FROM transactions t
          JOIN users u ON t.user_id = u.user_id
          LEFT JOIN subscription_plans sp ON t.plan_id = sp.plan_id
          {where_sql}
         ORDER BY t.transaction_date DESC
         LIMIT %s OFFSET %s
        """,
        params + [limit, offset],
    )
    total = (
        fetch_one(f"SELECT COUNT(*) AS c FROM transactions t {where_sql}", params) or {}
    ).get("c", 0)
    return {"items": rows, "total": total}


# ---------- raw DB browser ----------
ALLOWED_TABLES = {
    "countries", "users", "profiles", "subscription_plans", "user_subscriptions",
    "transactions", "media_content", "seasons", "episodes", "languages",
    "dubbing_studios", "video_streams", "audio_tracks", "subtitles", "genres",
    "content_genres", "persons", "roles", "content_cast", "watch_history",
    "ratings", "comments", "watchlist", "active_streams", "notifications",
    "content_availability", "recommendations",
}

ALLOWED_VIEWS = {
    "v_active_subscriptions", "v_content_details", "v_trending_content",
    "v_user_watch_statistics",
}


@router.get("/db/tables")
def list_tables():
    return {
        "tables": sorted(ALLOWED_TABLES),
        "views": sorted(ALLOWED_VIEWS),
    }


@router.get("/db/table/{name}")
def browse_table(name: str, limit: int = Query(100, ge=1, le=500), offset: int = 0):
    if name not in ALLOWED_TABLES and name not in ALLOWED_VIEWS:
        raise HTTPException(status_code=404, detail="Unknown table/view")
    # name is whitelisted so safe to interpolate
    rows = fetch_all(f"SELECT * FROM {name} LIMIT %s OFFSET %s", (limit, offset))
    total_row = fetch_one(f"SELECT COUNT(*) AS c FROM {name}")
    return {"items": rows, "total": total_row["c"] if total_row else 0}


@router.post("/db/query")
def run_sql(payload: SqlQuery):
    sql = payload.query.strip().rstrip(";")
    # Allow only single SELECT statements (and WITH ... SELECT) — defensive in depth.
    if ";" in sql:
        raise HTTPException(status_code=400, detail="Multiple statements not allowed")
    if not re.match(r"^(SELECT|WITH)\b", sql, re.IGNORECASE):
        raise HTTPException(status_code=400, detail="Only SELECT/WITH queries are allowed")
    forbidden = re.search(r"\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|GRANT|REVOKE|COPY)\b", sql, re.IGNORECASE)
    if forbidden:
        raise HTTPException(status_code=400, detail="Write statements are forbidden")
    try:
        rows = fetch_all(sql)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"SQL error: {e}")
    return {"items": rows, "count": len(rows)}
