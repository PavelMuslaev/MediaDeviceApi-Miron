from fastapi import FastAPI

from mediadevice.api import router


app = FastAPI(title="Media Device - Каталог.")
app.include_router(router)
