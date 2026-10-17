from typing import Any

from fastapi import HTTPException


def search_device_by_id(devices: list, device_id: int) -> dict[str, Any]:
    """Ищет устройство по id, иначе 404."""
    for device in devices:
        if device["id"] == device_id:
            return device
        
    raise HTTPException(status_code=404, detail="Такого id не найдено")
