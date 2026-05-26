"""SqlCinema FastAPI entrypoint."""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database import close_pool, fetch_one, init_pool
from routers import admin, auth, content, meta, profiles, ratings, subscriptions, watch


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_pool()
    try:
        fetch_one("SELECT refresh_subscription_statuses() AS updated")
    except Exception as e:
        print(f"[startup] refresh_subscription_statuses skipped: {e}")
    yield
    close_pool()


app = FastAPI(
    title="SqlCinema API",
    version="1.0.0",
    description="Backend for SqlCinema — a Netflix-style streaming platform.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["health"])
def root():
    return {"app": "SqlCinema", "status": "ok"}


@app.get("/health", tags=["health"])
def health():
    try:
        row = fetch_one("SELECT 1 AS ok")
        return {"db": "ok" if row else "fail"}
    except Exception as e:
        return {"db": "fail", "error": str(e)}


app.include_router(auth.router)
app.include_router(meta.router)
app.include_router(content.router)
app.include_router(profiles.router)
app.include_router(watch.router)
app.include_router(subscriptions.router)
app.include_router(ratings.router)
app.include_router(admin.router)
