from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class TransactionCreate(BaseModel):
    type: str = Field(..., pattern="^(income|expense)$", description="Type of transaction")
    amount: float = Field(..., gt=0, description="Transaction amount")
    description: Optional[str] = None


class TransactionResponse(BaseModel):
    id: int
    user_id: int
    type: str
    amount: float
    description: Optional[str] = None
    created_at: datetime  # ✅ tambahkan ini

    class Config:
        orm_mode = True
