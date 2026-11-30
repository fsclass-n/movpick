import asyncio
import logging
import os
from contextlib import asynccontextmanager, suppress

from fastapi import FastAPI, Query, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from sqlalchemy import func, select, text

from .config import settings
from .db import Base, SessionLocal, engine
from .models import Showtime
from .routers import admin, auth, rpa, showtimes, watches
from .routers.auth import ensure_demo_user, ensure_env_admin
from .security import user_from_token
from .services.crawler import crawler
from .services.monitor import monitor_loop
from .services.ws import manager

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("movpick")


def init_db() -> None:
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        ensure_env_admin(db)
        if settings.demo_login_enabled:
            ensure_demo_user(db, "user")
            ensure_demo_user(db, "admin")


@asynccontextmanager
async def lifespan(_: FastAPI):
    await asyncio.to_thread(init_db)
    log.info("DB ready: %s", engine.url.render_as_string(hide_password=True))
    tasks = []
    if settings.rpa_enabled:
        tasks = [asyncio.create_task(crawler.loop()), asyncio.create_task(monitor_loop())]
    yield
    for t in tasks:
        t.cancel()
        with suppress(asyncio.CancelledError):
            await t


app = FastAPI(title="movpick API", version="1.0.0", lifespan=lifespan,
              description="RPA 기반 영화 상영 시간표 동기화 · 명당 자리 실시간 예매 추천 API")
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_origins,
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
for r in (auth.router, showtimes.router, watches.router, admin.router, rpa.router):
    app.include_router(r)


@app.get("/")
def root():
    return {"service": "movpick-api", "docs": "/docs", "health": "/health"}


# UptimeRobot 등 외부 감시 도구는 HEAD로 확인하는 경우가 많아 GET/HEAD를 모두 허용한다. /health·/healthz·/api/health는 같은 응답의 별칭
@app.api_route("/healthz", methods=["GET", "HEAD"], include_in_schema=False)
@app.api_route("/api/health", methods=["GET", "HEAD"], include_in_schema=False)
@app.head("/health", include_in_schema=False)
@app.get("/health")
def health():
    with SessionLocal() as db:
        db.execute(text("SELECT 1"))
        count = db.scalar(select(func.count()).select_from(Showtime))
    return {"status": "ok", "commit": os.getenv("RENDER_GIT_COMMIT", "local")[:7], "db": engine.dialect.name,
            "showtimes": count, "ws_connections": manager.count,
            "crawler": {"enabled": crawler.enabled, "running": crawler.running, "mode": settings.rpa_mode}}


@app.websocket("/ws")
async def websocket(ws: WebSocket, token: str | None = Query(None)):
    with SessionLocal() as db:
        user = user_from_token(db, token)
    uid = user.id if user else None
    await manager.connect(ws, uid)
    await ws.send_json({"type": "hello", "user_id": uid, "crawler_running": crawler.running})
    try:
        while True:
            msg = await ws.receive_json()
            if msg.get("type") == "ping":
                await ws.send_json({"type": "pong"})
    except (WebSocketDisconnect, RuntimeError, ValueError):
        pass
    finally:
        await manager.disconnect(ws, uid)
