from fastapi import FastAPI

# Create FastAPI application
app = FastAPI(
    title="SupportHub API",
    description="Support Ticket Management System",
    version="1.0.0"
)


# Welcome API
@app.get("/")
def home():
    return {
        "message": "Welcome to SupportHub API",
        "status": "Running successfully"
    }


# Health check API
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }