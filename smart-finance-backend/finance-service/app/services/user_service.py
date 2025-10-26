import os
import requests
from fastapi import HTTPException

USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://user-service:8001")

def verify_user(token: str):
    """Memanggil /api/user/profile di user-service untuk verifikasi token"""
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{USER_SERVICE_URL}/api/user/profile", headers=headers)

    if response.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return response.json()["user"]  # {id, name, email}
