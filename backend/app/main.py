from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from sqlalchemy import text
from fastapi.middleware.cors import CORSMiddleware

from app import models, schemas
from app.database import SessionLocal
from app.auth_utils import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)


app = FastAPI(
    title="SupportHub Ticket Tracker API",
    description="Backend API for SupportHub Ticket Tracker",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------
# DATABASE DEPENDENCY
# -------------------------

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# -------------------------
# AUTHENTICATION
# -------------------------

security = HTTPBearer(
    scheme_name="Bearer Authentication",
    auto_error=True
)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    payload = decode_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user_id = payload.get("sub")

    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload"
        )

    try:
        user_id = int(user_id)
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID in token"
        )

    current_user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if current_user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )

    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )

    return current_user


# -------------------------
# BASIC ROUTES
# -------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to SupportHub Ticket Tracker API"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/db-check")
def database_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "database": "connected"
        }

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database connection failed"
        )


# -------------------------
# USER REGISTRATION
# -------------------------

@app.post(
    "/auth/register",
    response_model=schemas.UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    hashed_password = hash_password(user.password)

    new_user = models.User(
        name=user.name,
        email=user.email,
        hashed_password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


# -------------------------
# USER LOGIN
# -------------------------

@app.post(
    "/auth/login",
    response_model=schemas.TokenResponse
)
def login_user(
    user: schemas.UserLogin,
    db: Session = Depends(get_db)
):
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if not existing_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(
        user.password,
        existing_user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not existing_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )

    access_token = create_access_token(
        data={
            "sub": str(existing_user.id)
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# -------------------------
# GET LOGGED-IN USER
# -------------------------

@app.get(
    "/auth/me",
    response_model=schemas.UserResponse
)
def get_logged_in_user(
    current_user: models.User = Depends(get_current_user)
):
    return current_user


# -------------------------
# CREATE TICKET
# -------------------------

@app.post(
    "/tickets",
    response_model=schemas.TicketResponse,
    status_code=status.HTTP_201_CREATED
)
def create_ticket(
    ticket: schemas.TicketCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_ticket = models.Ticket(
        title=ticket.title,
        description=ticket.description,
        category=ticket.category,
        priority=ticket.priority,
        user_id=current_user.id
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket


# -------------------------
# GET TICKETS WITH SEARCH
# AND FILTERS
# -------------------------

@app.get(
    "/tickets",
    response_model=list[schemas.TicketResponse]
)
def get_my_tickets(
    search: str | None = None,
    status_filter: str | None = None,
    priority_filter: str | None = None,
    category_filter: str | None = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Get only logged-in user's tickets
    query = db.query(models.Ticket).filter(
        models.Ticket.user_id == current_user.id
    )

    # Search tickets by title
    if search:
        query = query.filter(
            models.Ticket.title.ilike(f"%{search}%")
        )

    # Filter tickets by status
    if status_filter:
        query = query.filter(
            models.Ticket.status == status_filter
        )

    # Filter tickets by priority
    if priority_filter:
        query = query.filter(
            models.Ticket.priority == priority_filter
        )

    # Filter tickets by category
    if category_filter:
        query = query.filter(
            models.Ticket.category.ilike(f"%{category_filter}%")
        )

    # Sort newest tickets first
    tickets = query.order_by(
        models.Ticket.created_at.desc()
    ).all()

    return tickets


# -------------------------
# GET SINGLE TICKET
# -------------------------

@app.get(
    "/tickets/{ticket_id}",
    response_model=schemas.TicketResponse
)
def get_ticket_by_id(
    ticket_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_ticket = db.query(models.Ticket).filter(
        models.Ticket.id == ticket_id,
        models.Ticket.user_id == current_user.id
    ).first()

    if not existing_ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    return existing_ticket


# -------------------------
# UPDATE TICKET
# -------------------------

@app.put(
    "/tickets/{ticket_id}",
    response_model=schemas.TicketResponse
)
def update_ticket(
    ticket_id: int,
    ticket_update: schemas.TicketUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Find ticket belonging to logged-in user
    existing_ticket = db.query(models.Ticket).filter(
        models.Ticket.id == ticket_id,
        models.Ticket.user_id == current_user.id
    ).first()

    if not existing_ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    # Get submitted update data
    update_data = ticket_update.model_dump(
        exclude_unset=True
    )

    # Ignore fields explicitly set to None
    update_data = {
        key: value
        for key, value in update_data.items()
        if value is not None
    }

    # Capture previous status
    old_status = existing_ticket.status

    # Check whether status is actually changing
    new_status = update_data.get("status")

    if new_status is not None and new_status != old_status:

        # Create status history record
        history_record = models.TicketStatusHistory(
            ticket_id=existing_ticket.id,
            old_status=old_status,
            new_status=new_status
        )

        db.add(history_record)

    # Update ticket fields
    for key, value in update_data.items():
        setattr(existing_ticket, key, value)

    try:
        db.commit()
        db.refresh(existing_ticket)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update ticket"
        )

    return existing_ticket


# -------------------------
# GET TICKET STATUS HISTORY
# -------------------------

@app.get(
    "/tickets/{ticket_id}/history",
    response_model=list[schemas.TicketStatusHistoryResponse]
)
def get_ticket_status_history(
    ticket_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check whether ticket belongs to logged-in user
    existing_ticket = db.query(models.Ticket).filter(
        models.Ticket.id == ticket_id,
        models.Ticket.user_id == current_user.id
    ).first()

    if not existing_ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    # Fetch ticket status history
    history = db.query(
        models.TicketStatusHistory
    ).filter(
        models.TicketStatusHistory.ticket_id == ticket_id
    ).order_by(
        models.TicketStatusHistory.changed_at.asc()
    ).all()

    return history


# -------------------------
# DELETE TICKET
# -------------------------

@app.delete("/tickets/{ticket_id}")
def delete_ticket(
    ticket_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing_ticket = db.query(models.Ticket).filter(
        models.Ticket.id == ticket_id,
        models.Ticket.user_id == current_user.id
    ).first()

    if not existing_ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    db.delete(existing_ticket)
    db.commit()

    return {
        "message": "Ticket deleted successfully"
    }


# -------------------------
# DASHBOARD STATISTICS
# -------------------------

@app.get("/dashboard/stats")
def get_dashboard_stats(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    total_tickets = db.query(models.Ticket).filter(
        models.Ticket.user_id == current_user.id
    ).count()

    open_tickets = db.query(models.Ticket).filter(
        models.Ticket.user_id == current_user.id,
        models.Ticket.status == "open"
    ).count()

    in_progress_tickets = db.query(models.Ticket).filter(
        models.Ticket.user_id == current_user.id,
        models.Ticket.status == "in_progress"
    ).count()

    resolved_tickets = db.query(models.Ticket).filter(
        models.Ticket.user_id == current_user.id,
        models.Ticket.status == "resolved"
    ).count()

    closed_tickets = db.query(models.Ticket).filter(
        models.Ticket.user_id == current_user.id,
        models.Ticket.status == "closed"
    ).count()

    return {
        "total_tickets": total_tickets,
        "open_tickets": open_tickets,
        "in_progress_tickets": in_progress_tickets,
        "resolved_tickets": resolved_tickets,
        "closed_tickets": closed_tickets
    }
    
