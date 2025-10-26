import os
import requests
from fastapi import HTTPException

FINANCE_SERVICE_URL = os.getenv("FINANCE_SERVICE_URL", "http://finance-service:8000")

def get_user_transactions(user_id: int, token: str):
    """
    Mengambil data transaksi user dari finance-service dengan autentikasi token JWT.
    """
    url = f"{FINANCE_SERVICE_URL}/api/finance/transactions?user_id={user_id}"
    headers = {"Authorization": token}  # token sudah dalam format "Bearer <JWT>"

    try:
        response = requests.get(url, headers=headers, timeout=5)
    except requests.exceptions.RequestException:
        raise HTTPException(status_code=503, detail="Finance Service unavailable")

    # Kalau token invalid → 403 atau 401 dari finance-service
    if response.status_code == 403:
        raise HTTPException(status_code=403, detail="Access forbidden by Finance Service")
    elif response.status_code == 401:
        raise HTTPException(status_code=401, detail="Unauthorized access to Finance Service")

    # Kalau error lain
    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail=f"Error fetching user transactions: {response.text}"
        )

    try:
        return response.json()
    except ValueError:
        raise HTTPException(status_code=500, detail="Invalid JSON from Finance Service")
