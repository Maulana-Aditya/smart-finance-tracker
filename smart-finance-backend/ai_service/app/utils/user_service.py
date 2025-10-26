import os
import requests
from fastapi import HTTPException

USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://user-service:8001")

def verify_user(token: str):
    """
    Memanggil endpoint profile dari user-service untuk memverifikasi token.
    Return: data user jika valid.
    """
    headers = {"Authorization": f"Bearer {token}"}
    try:
        response = requests.get(f"{USER_SERVICE_URL}/api/user/profile", headers=headers, timeout=5)
    except requests.exceptions.RequestException:
        raise HTTPException(status_code=503, detail="User Service unavailable")

    if response.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return response.json().get("user")
