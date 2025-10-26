from fastapi import FastAPI
from fastapi.openapi.utils import get_openapi
from app.database.db import Base, engine
from app.routes import transaction_routes
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Finance Service", version="1.0")

Base.metadata.create_all(bind=engine)
app.include_router(transaction_routes.router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    openapi_schema = get_openapi(
        title="Finance Service",
        version="1.0",
        routes=app.routes,
    )
    openapi_schema["components"]["securitySchemes"] = {
        "HTTPBearer": {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"},
    }
    for path in openapi_schema["paths"].values():
        for method in path.values():
            method["security"] = [{"HTTPBearer": []}]
    app.openapi_schema = openapi_schema
    return app.openapi_schema

app.openapi = custom_openapi

@app.get("/")
def root():
    return {"message": "Finance Service is running 🚀"}
