"""Public meta endpoints (countries, languages, etc.)."""
from fastapi import APIRouter

from database import fetch_all


router = APIRouter(tags=["meta"])


@router.get("/countries")
def list_countries():
    return fetch_all("SELECT country_id, name, iso_code FROM countries ORDER BY name")


@router.get("/languages")
def list_languages():
    return fetch_all("SELECT language_id, code, name FROM languages ORDER BY name")
