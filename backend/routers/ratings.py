from fastapi import APIRouter, Depends, HTTPException

from database import execute, execute_returning, fetch_all, fetch_one
from models.schemas import CommentIn, RatingIn
from security import get_current_user


router = APIRouter(tags=["ratings"])


def _ensure_profile_owned_by(user_id: int, profile_id: int) -> dict:
    profile = fetch_one(
        "SELECT profile_id, user_id FROM profiles WHERE profile_id = %s",
        (profile_id,),
    )
    if not profile or profile["user_id"] != user_id:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.get("/ratings/{profile_id}/{content_id}")
def get_rating(profile_id: int, content_id: int, user: dict = Depends(get_current_user)):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    row = fetch_one(
        "SELECT rating_id, profile_id, content_id, score, created_at FROM ratings WHERE profile_id = %s AND content_id = %s",
        (profile_id, content_id),
    )
    return row or {}


@router.post("/ratings/{profile_id}/{content_id}")
def upsert_rating(
    profile_id: int,
    content_id: int,
    payload: RatingIn,
    user: dict = Depends(get_current_user),
):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    return execute_returning(
        """
        INSERT INTO ratings (profile_id, content_id, score)
        VALUES (%s, %s, %s)
        ON CONFLICT (profile_id, content_id)
        DO UPDATE SET score = EXCLUDED.score, created_at = CURRENT_TIMESTAMP
        RETURNING rating_id, profile_id, content_id, score, created_at
        """,
        (profile_id, content_id, payload.score),
    )


@router.delete("/ratings/{profile_id}/{content_id}", status_code=204)
def delete_rating(profile_id: int, content_id: int, user: dict = Depends(get_current_user)):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    execute("DELETE FROM ratings WHERE profile_id = %s AND content_id = %s", (profile_id, content_id))


@router.post("/comments/{profile_id}/{content_id}", status_code=201)
def post_comment(
    profile_id: int,
    content_id: int,
    payload: CommentIn,
    user: dict = Depends(get_current_user),
):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    return execute_returning(
        """
        INSERT INTO comments (profile_id, content_id, comment_text)
        VALUES (%s, %s, %s)
        RETURNING comment_id, profile_id, content_id, comment_text, created_at
        """,
        (profile_id, content_id, payload.comment_text),
    )


@router.get("/watchlist/{profile_id}")
def list_watchlist(profile_id: int, user: dict = Depends(get_current_user)):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    return fetch_all(
        """
        SELECT w.profile_id, w.content_id, w.added_at,
               vcd.title, vcd.poster_url, vcd.backdrop_url, vcd.content_type,
               vcd.avg_rating, vcd.genres
          FROM watchlist w
          JOIN v_content_details vcd ON w.content_id = vcd.content_id
         WHERE w.profile_id = %s
         ORDER BY w.added_at DESC
        """,
        (profile_id,),
    )


@router.post("/watchlist/{profile_id}/{content_id}", status_code=201)
def add_to_watchlist(profile_id: int, content_id: int, user: dict = Depends(get_current_user)):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    return execute_returning(
        """
        INSERT INTO watchlist (profile_id, content_id)
        VALUES (%s, %s)
        ON CONFLICT (profile_id, content_id) DO NOTHING
        RETURNING watchlist_id, profile_id, content_id, added_at
        """,
        (profile_id, content_id),
    )


@router.delete("/watchlist/{profile_id}/{content_id}", status_code=204)
def remove_from_watchlist(profile_id: int, content_id: int, user: dict = Depends(get_current_user)):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    execute("DELETE FROM watchlist WHERE profile_id = %s AND content_id = %s", (profile_id, content_id))
