from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from database import fetch_all, fetch_one


router = APIRouter(prefix="/content", tags=["content"])


@router.get("/trending")
def trending():
    return fetch_all(
        """
        SELECT vt.*, vcd.genres, vcd.age_rating
          FROM v_trending_content vt
          JOIN v_content_details vcd ON vt.content_id = vcd.content_id
         LIMIT 20
        """
    )


@router.get("/genres")
def list_genres():
    return fetch_all("SELECT genre_id, name FROM genres ORDER BY name")


@router.get("")
def list_content(
    q: Optional[str] = Query(None, description="Search by title"),
    genre_id: Optional[int] = None,
    content_type: Optional[str] = None,
    limit: int = Query(60, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    where = []
    params: list = []
    if q:
        where.append("vcd.title ILIKE %s")
        params.append(f"%{q}%")
    if genre_id is not None:
        where.append(
            "EXISTS (SELECT 1 FROM content_genres cg WHERE cg.content_id = vcd.content_id AND cg.genre_id = %s)"
        )
        params.append(genre_id)
    if content_type:
        where.append("vcd.content_type = %s")
        params.append(content_type)

    where_sql = ("WHERE " + " AND ".join(where)) if where else ""
    params.extend([limit, offset])

    rows = fetch_all(
        f"""
        SELECT vcd.*
          FROM v_content_details vcd
          {where_sql}
         ORDER BY vcd.title
         LIMIT %s OFFSET %s
        """,
        params,
    )
    return rows


@router.get("/episode/{episode_id}")
def episode_detail(episode_id: int):
    row = fetch_one(
        """
        SELECT e.episode_id, e.episode_number, e.title AS episode_title, e.duration_seconds,
               s.season_id, s.season_number, s.title AS season_title,
               mc.content_id, mc.title AS content_title, mc.description,
               mc.poster_url, mc.backdrop_url, mc.age_rating, mc.content_type
          FROM episodes e
          JOIN seasons s        ON e.season_id  = s.season_id
          JOIN media_content mc ON s.content_id = mc.content_id
         WHERE e.episode_id = %s
        """,
        (episode_id,),
    )
    if not row:
        raise HTTPException(status_code=404, detail="Episode not found")

    row["video_streams"] = fetch_all(
        "SELECT resolution, video_url FROM video_streams WHERE episode_id = %s",
        (episode_id,),
    )
    row["audio_tracks"] = fetch_all(
        """
        SELECT at.language_id, l.code, l.name, at.is_original, at.audio_url, ds.name AS studio
          FROM audio_tracks at
          JOIN languages l        ON at.language_id = l.language_id
          LEFT JOIN dubbing_studios ds ON at.studio_id  = ds.studio_id
         WHERE at.episode_id = %s
        """,
        (episode_id,),
    )
    row["subtitles"] = fetch_all(
        """
        SELECT s.language_id, l.code, l.name, s.file_url
          FROM subtitles s
          JOIN languages l ON s.language_id = l.language_id
         WHERE s.episode_id = %s
        """,
        (episode_id,),
    )
    return row


@router.get("/{content_id}")
def content_detail(content_id: int):
    content = fetch_one("SELECT * FROM v_content_details WHERE content_id = %s", (content_id,))
    if not content:
        raise HTTPException(status_code=404, detail="Content not found")

    seasons = fetch_all(
        "SELECT season_id, season_number, title FROM seasons WHERE content_id = %s ORDER BY season_number",
        (content_id,),
    )
    for season in seasons:
        season["episodes"] = fetch_all(
            """
            SELECT episode_id, episode_number, title, duration_seconds
              FROM episodes
             WHERE season_id = %s
             ORDER BY episode_number
            """,
            (season["season_id"],),
        )

    cast = fetch_all(
        """
        SELECT p.person_id, p.full_name, p.birth_date, p.bio,
               r.role_name, cc.character_name
          FROM content_cast cc
          JOIN persons p ON cc.person_id = p.person_id
          JOIN roles   r ON cc.role_id   = r.role_id
         WHERE cc.content_id = %s
         ORDER BY r.role_name, p.full_name
        """,
        (content_id,),
    )

    comments = fetch_all(
        """
        SELECT c.comment_id, c.comment_text, c.created_at,
               pr.profile_name
          FROM comments c
          JOIN profiles pr ON c.profile_id = pr.profile_id
         WHERE c.content_id = %s
         ORDER BY c.created_at DESC
         LIMIT 50
        """,
        (content_id,),
    )

    content["seasons"] = seasons
    content["cast"] = cast
    content["comments"] = comments
    return content
