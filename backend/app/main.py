from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.routes import router as ai_router

app = FastAPI(
    title="EV Routing AI API",
    description="سرویس مسیریابی هوشمند خودروی برقی با ۷ الگوریتم جستجوی ناآگاهانه و آگاهانه",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router)


@app.get("/health")
def health_check() -> dict:
    return {"status": "ok"}