
from app.database import Base, engine
from app import models

# Create all database tables defined in models
Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
