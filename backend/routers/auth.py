from fastapi import APIRouter, HTTPException, status

from database import execute_returning, fetch_one
from models.schemas import LoginRequest, RegisterRequest, TokenResponse
from security import create_access_token, hash_password, verify_password


router = APIRouter(prefix="/auth", tags=["auth"])


def _public_user(user: dict) -> dict:
    return {
        "user_id": user["user_id"],
        "name": user["name"],
        "surname": user["surname"],
        "email": user["email"],
        "country_id": user["country_id"],
        "is_active": user["is_active"],
        "is_admin": user["is_admin"],
    }


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    existing = fetch_one("SELECT user_id FROM users WHERE email = %s", (payload.email,))
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    country = fetch_one("SELECT country_id FROM countries WHERE country_id = %s", (payload.country_id,))
    if not country:
        raise HTTPException(status_code=400, detail="Unknown country_id")

    user = execute_returning(
        """
        INSERT INTO users (name, surname, password_hash, email, country_id, is_active, is_admin)
        VALUES (%s, %s, %s, %s, %s, TRUE, FALSE)
        RETURNING user_id, name, surname, email, country_id, is_active, is_admin
        """,
        (payload.name, payload.surname, hash_password(payload.password), payload.email, payload.country_id),
    )
    assert user is not None

    execute_returning(
        "INSERT INTO profiles (user_id, profile_name, is_child) VALUES (%s, %s, FALSE) RETURNING profile_id",
        (user["user_id"], payload.name),
    )

    token = create_access_token({"sub": str(user["user_id"])})
    return TokenResponse(access_token=token, user=_public_user(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    user = fetch_one(
        "SELECT user_id, name, surname, email, country_id, is_active, is_admin, password_hash "
        "FROM users WHERE email = %s",
        (payload.email,),
    )
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user["is_active"]:
        raise HTTPException(status_code=403, detail="Account disabled")

    token = create_access_token({"sub": str(user["user_id"])})
    return TokenResponse(access_token=token, user=_public_user(user))
