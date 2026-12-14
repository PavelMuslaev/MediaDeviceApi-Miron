from fastapi import APIRouter

from mediadevice.api.category import router as router1
from mediadevice.api.device import router as router2
from mediadevice.api.review import router as router3


router = APIRouter()
router.include_router(router1)
router.include_router(router2)
router.include_router(router3)
