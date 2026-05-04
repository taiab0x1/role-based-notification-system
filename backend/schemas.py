from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class UserBase(BaseModel):
    name: str
    role: str

class User(UserBase):
    id: int
    class Config:
        from_attributes = True

class NotificationBase(BaseModel):
    title: str
    message: str
    target_roles: List[str]

class NotificationCreate(NotificationBase):
    pass

class Notification(NotificationBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class NotificationStatusUpdate(BaseModel):
    is_read: bool

class NotificationWithStatus(BaseModel):
    id: int
    title: str
    message: str
    created_at: datetime
    is_read: bool
    class Config:
        from_attributes = True
