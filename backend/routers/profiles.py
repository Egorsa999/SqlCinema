from fastapi import APIRouter, Depends, HTTPException

from database import execute, execute_returning, fetch_all, fetch_one
from models.schemas import ProfileCreate, ProfileOut, ProfileUpdate
from security import get_current_user


router = APIRouter(prefix="/profiles", tags=["profiles"])


@router.get("", response_model=list[ProfileOut])
def list_profiles(user: dict = Depends(get_current_user)):
    return fetch_all(
        "SELECT profile_id, user_id, profile_name, is_child FROM profiles WHERE user_id = %s ORDER BY profile_id",
        (user["user_id"],),
    )


@router.post("", response_model=ProfileOut, status_code=201)
def create_profile(payload: ProfileCreate, user: dict = Depends(get_current_user)):
    return execute_returning(
        """
        INSERT INTO profiles (user_id, profile_name, is_child)
        VALUES (%s, %s, %s)
        RETURNING profile_id, user_id, profile_name, is_child
        """,
        (user["user_id"], payload.profile_name, payload.is_child),
    )


@router.patch("/{profile_id}", response_model=ProfileOut)
def update_profile(
    profile_id: int,
    payload: ProfileUpdate,
    user: dict = Depends(get_current_user),
):
    existing = fetch_one(
        "SELECT profile_id, user_id FROM profiles WHERE profile_id = %s",
        (profile_id,),
    )
    if not existing or existing["user_id"] != user["user_id"]:
        raise HTTPException(status_code=404, detail="Profile not found")

    sets = []
    params: list = []
    if payload.profile_name is not None:
        sets.append("profile_name = %s")
        params.append(payload.profile_name)
    if payload.is_child is not None:
        sets.append("is_child = %s")
        params.append(payload.is_child)
    if not sets:
        return fetch_one(
            "SELECT profile_id, user_id, profile_name, is_child FROM profiles WHERE profile_id = %s",
            (profile_id,),
        )
    params.append(profile_id)
    return execute_returning(
        f"UPDATE profiles SET {', '.join(sets)} WHERE profile_id = %s RETURNING profile_id, user_id, profile_name, is_child",
        params,
    )


@router.delete("/{profile_id}", status_code=204)
def delete_profile(profile_id: int, user: dict = Depends(get_current_user)):
    existing = fetch_one(
        "SELECT profile_id, user_id FROM profiles WHERE profile_id = %s",
        (profile_id,),
    )
    if not existing or existing["user_id"] != user["user_id"]:
        raise HTTPException(status_code=404, detail="Profile not found")
    try:
        execute("DELETE FROM profiles WHERE profile_id = %s", (profile_id,))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    return None


@router.get("/{profile_id}/history")
def profile_history(profile_id: int, user: dict = Depends(get_current_user)):
    profile = fetch_one("SELECT user_id FROM profiles WHERE profile_id = %s", (profile_id,))
    if not profile or profile["user_id"] != user["user_id"]:
        raise HTTPException(status_code=404, detail="Profile not found")

    return fetch_all(
        """
        SELECT wh.episode_id, wh.progress_seconds, wh.is_completed, wh.last_watched_at,
               e.title AS episode_title, e.duration_seconds, e.episode_number,
               s.season_number, s.season_id,
               mc.content_id, mc.title AS content_title, mc.poster_url, mc.backdrop_url, mc.content_type
          FROM watch_history wh
          JOIN episodes e        ON wh.episode_id = e.episode_id
          JOIN seasons s         ON e.season_id   = s.season_id
          JOIN media_content mc  ON s.content_id  = mc.content_id
         WHERE wh.profile_id = %s
         ORDER BY wh.last_watched_at DESC
         LIMIT 100
        """,
        (profile_id,),
    )


@router.get("/{profile_id}/stats")
def profile_stats(profile_id: int, user: dict = Depends(get_current_user)):
    profile = fetch_one("SELECT user_id FROM profiles WHERE profile_id = %s", (profile_id,))
    if not profile or profile["user_id"] != user["user_id"]:
        raise HTTPException(status_code=404, detail="Profile not found")
    return fetch_one(
        "SELECT * FROM v_user_watch_statistics WHERE profile_id = %s",
        (profile_id,),
    ) or {
        "profile_id": profile_id,
        "total_watch_seconds": 0,
        "episodes_watched": 0,
        "favorite_genres": None,
    }


@router.get("/{profile_id}/recommendations")
def profile_recommendations(profile_id: int, user: dict = Depends(get_current_user)):
    profile = fetch_one("SELECT user_id FROM profiles WHERE profile_id = %s", (profile_id,))
    if not profile or profile["user_id"] != user["user_id"]:
        raise HTTPException(status_code=404, detail="Profile not found")
    return fetch_all(
        """
        SELECT r.score, r.reason, vcd.*
          FROM recommendations r
          JOIN v_content_details vcd ON r.content_id = vcd.content_id
         WHERE r.profile_id = %s
         ORDER BY r.score DESC
         LIMIT 20
        """,
        (profile_id,),
    )
