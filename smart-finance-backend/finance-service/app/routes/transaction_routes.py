from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, case  # ✅ tambahkan import case
from app.database.db import get_db
from app.models.transaction import Transaction
from app.models.schemas import TransactionCreate, TransactionResponse
from typing import List
from app.utils.auth import get_current_user  # ✅ ambil user langsung dari token JWT

router = APIRouter(prefix="/api/finance", tags=["Finance"])

# ==============================
# CREATE TRANSACTION
# ==============================
@router.post("/transaction", response_model=TransactionResponse)
def create_transaction(
    payload: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["user_id"]

    transaction = Transaction(
        user_id=user_id,
        type=payload.type,
        amount=payload.amount,
        description=payload.description,
    )

    db.add(transaction)
    db.commit()
    db.refresh(transaction)

    return transaction


# ==============================
# GET TRANSACTIONS
# ==============================
@router.get("/transactions", response_model=List[TransactionResponse])
def get_transactions(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["user_id"]
    transactions = db.query(Transaction).filter(Transaction.user_id == user_id).all()
    return transactions


# ==============================
# GET BALANCE
# ==============================
@router.get("/balance")
def get_balance(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["user_id"]

    income = db.query(func.sum(Transaction.amount)).filter(
        Transaction.user_id == user_id, Transaction.type == "income"
    ).scalar() or 0

    expense = db.query(func.sum(Transaction.amount)).filter(
        Transaction.user_id == user_id, Transaction.type == "expense"
    ).scalar() or 0

    balance = income - expense

    return {
        "user_id": user_id,
        "balance": balance,
        "income": income,
        "expense": expense,
    }


# ==============================
# GET MONTHLY SUMMARY
# ==============================
@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["user_id"]

    results = (
        db.query(
            func.date_trunc("month", Transaction.created_at).label("month"),
            func.sum(
                case((Transaction.type == "income", Transaction.amount), else_=0)
            ).label("total_income"),
            func.sum(
                case((Transaction.type == "expense", Transaction.amount), else_=0)
            ).label("total_expense"),
        )
        .filter(Transaction.user_id == user_id)
        .group_by(func.date_trunc("month", Transaction.created_at))
        .order_by(func.date_trunc("month", Transaction.created_at))
        .all()
    )

    summary = [
        {
            "month": r.month.strftime("%Y-%m"),
            "income": float(r.total_income),
            "expense": float(r.total_expense),
        }
        for r in results
    ]

    return {"user_id": user_id, "summary": summary}
# ==============================
# UPDATE TRANSACTION
# ==============================
@router.put("/transaction/{transaction_id}", response_model=TransactionResponse)
def update_transaction(
    transaction_id: int,
    payload: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["user_id"]

    # Cari transaksi berdasarkan ID & user
    transaction = (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id, Transaction.user_id == user_id)
        .first()
    )

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    # Update field yang diubah
    transaction.type = payload.type
    transaction.amount = payload.amount
    transaction.description = payload.description

    db.commit()
    db.refresh(transaction)

    return transaction


# ==============================
# DELETE TRANSACTION
# ==============================
@router.delete("/transaction/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    user_id = current_user["user_id"]

    # Pastikan transaksi milik user
    transaction = (
        db.query(Transaction)
        .filter(Transaction.id == transaction_id, Transaction.user_id == user_id)
        .first()
    )

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    db.delete(transaction)
    db.commit()

    return {"message": f"Transaction {transaction_id} deleted successfully"}
