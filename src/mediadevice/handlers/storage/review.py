from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field

from mediadevice.handlers.storage.base import Storage
from mediadevice.schemas.review import Review

# ----------------------- Путь к файлу -----------------------------
REVIEW_FILE = Path(__file__).resolve().parents[2] / "data" / "reviews.json"


# ----------------------- Схема всего файла -----------------------
class ReviewState(BaseModel):
    """Содержимое JSON-файла: следующий id и список устройств."""

    model_config = ConfigDict(
        extra="forbid"  # Запрещает дополнительные поля
    )

    reviews: list[Review] = Field(default_factory=list)


class ReviewStorage(Storage):
    def __init__(
        self,
        path: Path = REVIEW_FILE,
        model=ReviewState,
        empty_state=ReviewState(reviews=[]),
    ):
        super().__init__(path, model, empty_state)
