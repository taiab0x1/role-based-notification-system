from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from .database import Base
import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    role = Column(String)  # Admin, Manager, Editor, Viewer, Support

    notification_statuses = relationship("NotificationStatus", back_populates="user")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    message = Column(String)
    target_roles = Column(JSON)  # ["Admin", "Manager"] etc or ["all"]
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    statuses = relationship("NotificationStatus", back_populates="notification")

class NotificationStatus(Base):
    __tablename__ = "notification_statuses"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    notification_id = Column(Integer, ForeignKey("notifications.id"))
    is_read = Column(Boolean, default=False)

    user = relationship("User", back_populates="notification_statuses")
    notification = relationship("Notification", back_populates="statuses")
