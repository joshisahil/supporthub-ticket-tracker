
from fastapi import FastAPI
from sqlalchemy import text

from app.database import engine

app = FastAPI(
    title="SupportHub API",
    description="Support Ticket Management System",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to SupportHub API",
        "status": "Running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/db-check")
def database_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "message": "MySQL database connected successfully"
        }

    except Exception as error:
        return {
            "status": "error",
            "message": str(error)
        }
