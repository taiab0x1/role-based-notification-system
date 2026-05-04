from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Dict
import json

from . import models, schemas, database
from .database import engine, get_db

# Initialize database tables on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Role-Based Notification System")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

/**
 * ConnectionManager Class
 * Manages active WebSocket connections for real-time notification delivery.
 * Design Decision: Stores connections by user_id to support multi-device sessions
 * and targeted delivery.
 */
class ConnectionManager:
    def __init__(self):
        # Dictionary mapping user_id to a list of their active WebSocket connections
        self.active_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        """Accepts and stores a new connection for a specific user."""
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: int):
        """Removes a connection when a client disconnects."""
        if user_id in self.active_connections:
            self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: int):
        """Sends a JSON message to all active connections of a specific user."""
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                await connection.send_json(message)

    async def broadcast_to_roles(self, message: dict, roles: List[str], db: Session):
        """
        Broadcasts a message to all users belonging to specified roles.
        Design Decision: If 'all' is in roles, we fetch every user to ensure
        everyone receives the system-wide broadcast.
        """
        target_users = []
        if "all" in roles:
            target_users = db.query(models.User).all()
        else:
            target_users = db.query(models.User).filter(models.User.role.in_(roles)).all()
        
        for user in target_users:
            await self.send_personal_message(message, user.id)

manager = ConnectionManager()

/**
 * Database Seeding
 * Pre-populates the database with 6 users across 5 different roles for demo purposes.
 * This runs automatically on application startup if the user table is empty.
 */
@app.on_event("startup")
def seed_db():
    db = next(get_db())
    if db.query(models.User).count() == 0:
        users = [
            models.User(name="Alice Admin", role="Admin"),
            models.User(name="Bob Manager", role="Manager"),
            models.User(name="Charlie Editor", role="Editor"),
            models.User(name="David Viewer", role="Viewer"),
            models.User(name="Eve Support", role="Support"),
            models.User(name="Frank Manager", role="Manager"),
        ]
        db.add_all(users)
        db.commit()

@app.get("/users", response_model=List[schemas.User])
def get_users(db: Session = Depends(get_db)):
    """Returns a list of all users for the 'User Switcher' dropdown."""
    return db.query(models.User).all()

@app.post("/notifications", response_model=schemas.Notification)
async def create_notification(notification: schemas.NotificationCreate, db: Session = Depends(get_db)):
    """
    Creates a new notification and triggers real-time broadcast.
    Logic:
    1. Persist the main Notification record.
    2. Create individual NotificationStatus records for every recipient (tracking read/unread).
    3. Trigger WebSocket broadcast via ConnectionManager.
    """
    db_notification = models.Notification(
        title=notification.title,
        message=notification.message,
        target_roles=notification.target_roles
    )
    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)

    # Determine which users should receive this notification
    target_users = []
    if "all" in notification.target_roles:
        target_users = db.query(models.User).all()
    else:
        target_users = db.query(models.User).filter(models.User.role.in_(notification.target_roles)).all()

    # Design Decision: Persistence of read status per-user allows for accurate
    # 'unread count' badges across sessions and devices.
    for user in target_users:
        status = models.NotificationStatus(user_id=user.id, notification_id=db_notification.id)
        db.add(status)
    
    db.commit()

    # Real-time dispatch
    await manager.broadcast_to_roles({
        "type": "NEW_NOTIFICATION",
        "data": {
            "id": db_notification.id,
            "title": db_notification.title,
            "message": db_notification.message,
            "created_at": db_notification.created_at.isoformat(),
            "is_read": False
        }
    }, notification.target_roles, db)

    return db_notification

@app.get("/notifications/{user_id}", response_model=List[schemas.NotificationWithStatus])
def get_user_notifications(user_id: int, db: Session = Depends(get_db)):
    """Retrieves all notifications for a specific user, sorted by newest first."""
    notifications = db.query(
        models.Notification.id,
        models.Notification.title,
        models.Notification.message,
        models.Notification.created_at,
        models.NotificationStatus.is_read
    ).join(models.NotificationStatus).filter(models.NotificationStatus.user_id == user_id).order_by(models.Notification.created_at.desc()).all()
    
    return [
        schemas.NotificationWithStatus(
            id=n.id,
            title=n.title,
            message=n.message,
            created_at=n.created_at,
            is_read=n.is_read
        ) for n in notifications
    ]

@app.patch("/notifications/{notification_id}/status/{user_id}")
def update_notification_status(notification_id: int, user_id: int, status_update: schemas.NotificationStatusUpdate, db: Session = Depends(get_db)):
    """Updates the read/unread status for a specific user and notification."""
    db_status = db.query(models.NotificationStatus).filter(
        models.NotificationStatus.notification_id == notification_id,
        models.NotificationStatus.user_id == user_id
    ).first()
    
    if not db_status:
        raise HTTPException(status_code=404, detail="Notification status not found")
    
    db_status.is_read = status_update.is_read
    db.commit()
    return {"message": "Status updated"}

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: int):
    """
    Entry point for real-time notification stream.
    Design Decision: Uses a simple keep-alive loop to maintain the connection.
    """
    await manager.connect(websocket, user_id)
    try:
        while True:
            # We don't expect messages from client for now, but need to listen to detect disconnects
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
