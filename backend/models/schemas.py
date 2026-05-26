"""Pydantic request/response schemas."""
from datetime import date, datetime
from decimal import Decimal
from typing import Optional, Literal

from pydantic import BaseModel, EmailStr, Field


# ---------- Auth ----------
class RegisterRequest(BaseModel):
    name: str
    surname: str
    email: EmailStr
    password: str = Field(min_length=6)
    country_id: int


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


# ---------- Users / profiles ----------
class UserOut(BaseModel):
    user_id: int
    name: str
    surname: str
    email: EmailStr
    country_id: int
    is_active: bool
    is_admin: bool
    created_at: datetime


class UserUpdate(BaseModel):
    name: Optional[str] = None
    surname: Optional[str] = None
    email: Optional[EmailStr] = None
    country_id: Optional[int] = None
    is_active: Optional[bool] = None
    is_admin: Optional[bool] = None


class ProfileCreate(BaseModel):
    profile_name: str
    is_child: bool = False


class ProfileUpdate(BaseModel):
    profile_name: Optional[str] = None
    is_child: Optional[bool] = None


class ProfileOut(BaseModel):
    profile_id: int
    user_id: int
    profile_name: str
    is_child: bool


# ---------- Subscriptions ----------
class PlanOut(BaseModel):
    plan_id: int
    plan_name: str
    price: Decimal
    max_resolution: str
    max_screens: int
    valid_from: date
    valid_to: Optional[date]


class PlanCreate(BaseModel):
    plan_name: str
    price: Decimal
    max_resolution: Literal["480p", "720p", "1080p", "4K"]
    max_screens: int = Field(ge=1)
    valid_from: Optional[date] = None
    valid_to: Optional[date] = None


class SubscriptionPurchase(BaseModel):
    plan_id: int
    amount: Decimal


class SubscriptionOut(BaseModel):
    subscription_id: int
    user_id: int
    plan_id: int
    start_date: date
    end_date: Optional[date]
    is_active: bool


class TransactionOut(BaseModel):
    transaction_id: int
    user_id: int
    plan_id: Optional[int]
    amount: Decimal
    transaction_date: datetime
    status: str


# ---------- Content ----------
class ContentOut(BaseModel):
    content_id: int
    title: str
    description: Optional[str] = None
    release_year: int
    age_rating: str
    total_seasons: int
    content_type: str
    poster_url: Optional[str] = None
    backdrop_url: Optional[str] = None
    avg_rating: Optional[Decimal] = None
    rating_count: Optional[int] = None
    genres: Optional[str] = None
    main_actors: Optional[str] = None
    directors: Optional[str] = None


class ContentCreate(BaseModel):
    title: str
    description: Optional[str] = None
    release_year: int
    age_rating: Literal["G", "PG", "PG-13", "R", "NC-17", "TV-Y", "TV-G", "TV-PG", "TV-14", "TV-MA"]
    total_seasons: int = 1
    content_type: Literal["movie", "series"]
    poster_url: Optional[str] = None
    backdrop_url: Optional[str] = None
    genre_ids: list[int] = []


class ContentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    release_year: Optional[int] = None
    age_rating: Optional[str] = None
    total_seasons: Optional[int] = None
    content_type: Optional[str] = None
    poster_url: Optional[str] = None
    backdrop_url: Optional[str] = None
    genre_ids: Optional[list[int]] = None


class SeasonOut(BaseModel):
    season_id: int
    content_id: int
    season_number: int
    title: Optional[str]


class EpisodeOut(BaseModel):
    episode_id: int
    season_id: int
    episode_number: int
    title: str
    duration_seconds: int


# ---------- Watch / ratings ----------
class WatchProgress(BaseModel):
    progress_seconds: int = Field(ge=0)
    is_completed: bool = False


class RatingIn(BaseModel):
    score: int = Field(ge=1, le=10)


class CommentIn(BaseModel):
    comment_text: str = Field(min_length=1)


# ---------- Admin generic ----------
class SqlQuery(BaseModel):
    query: str = Field(min_length=1, max_length=4000)
