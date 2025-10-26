from fastapi import APIRouter, Depends
from app.utils.auth import get_current_user
from app.utils.user_service import verify_user
from app.utils.data_fetcher import get_user_transactions
from app.services.ai_analyzer import analyze_financial_data
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/insight")
def get_ai_insight(current_user: dict = Depends(get_current_user)):
    """
    Endpoint AI insight dengan otentikasi JWT & verifikasi user ke user-service.
    """
    # verifikasi token ke user-service
    user_data = verify_user(current_user["token"])
    user_id = user_data["id"]

    # ambil data transaksi user dari finance-service
    transactions = get_user_transactions(user_id, token=f"Bearer {current_user['token']}")
    logger.info(f"Fetched {len(transactions)} transactions for user {user_id}")

    # jika transaksi kosong
    if not transactions:
        return {"user_id": user_id, "insights": {"message": "No transaction data available."}}

    insights = analyze_financial_data(transactions)
    return {"user_id": user_id, "insights": insights}
