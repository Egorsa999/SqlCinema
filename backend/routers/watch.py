from fastapi import APIRouter, Depends, HTTPException

from database import execute_returning, fetch_one
from models.schemas import WatchProgress
from security import get_current_user


router = APIRouter(prefix="/watch", tags=["watch"])


def _ensure_profile_owned_by(user_id: int, profile_id: int) -> dict:
    profile = fetch_one(
        "SELECT profile_id, user_id, is_child FROM profiles WHERE profile_id = %s",
        (profile_id,),
    )
    if not profile or profile["user_id"] != user_id:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.get("/access/{profile_id}/{episode_id}")
def can_watch(profile_id: int, episode_id: int, user: dict = Depends(get_current_user)):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    allowed = fetch_one(
        "SELECT check_user_access(%s, %s) AS allowed",
        (profile_id, episode_id),
    )
    return {"allowed": bool(allowed and allowed["allowed"])}


@router.post("/{profile_id}/{episode_id}")
def upsert_progress(
    profile_id: int,
    episode_id: int,
    payload: WatchProgress,
    user: dict = Depends(get_current_user),
):
    _ensure_profile_owned_by(user["user_id"], profile_id)

    episode = fetch_one("SELECT episode_id, duration_seconds FROM episodes WHERE episode_id = %s", (episode_id,))
    if not episode:
        raise HTTPException(status_code=404, detail="Episode not found")

    is_completed = payload.is_completed or (
        episode["duration_seconds"] > 0
        and payload.progress_seconds >= int(episode["duration_seconds"] * 0.9)
    )

    row = execute_returning(
        """
        INSERT INTO watch_history (profile_id, episode_id, progress_seconds, is_completed, last_watched_at)
        VALUES (%s, %s, %s, %s, CURRENT_TIMESTAMP)
        ON CONFLICT (profile_id, episode_id)
        DO UPDATE SET
            progress_seconds = GREATEST(watch_history.progress_seconds, EXCLUDED.progress_seconds),
            is_completed     = EXCLUDED.is_completed OR watch_history.is_completed,
            last_watched_at  = CURRENT_TIMESTAMP
        RETURNING profile_id, episode_id, progress_seconds, is_completed, last_watched_at
        """,
        (profile_id, episode_id, payload.progress_seconds, is_completed),
    )
    return row


@router.get("/{profile_id}/{episode_id}")
def get_progress(profile_id: int, episode_id: int, user: dict = Depends(get_current_user)):
    _ensure_profile_owned_by(user["user_id"], profile_id)
    row = fetch_one(
        "SELECT profile_id, episode_id, progress_seconds, is_completed, last_watched_at "
        "FROM watch_history WHERE profile_id = %s AND episode_id = %s",
        (profile_id, episode_id),
    )
    if not row:
        return {
            "profile_id": profile_id,
            "episode_id": episode_id,
            "progress_seconds": 0,
            "is_completed": False,
            "last_watched_at": None,
        }
    return row
