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


def create_empty_state() -> ReviewStorage:
    return ReviewStorage(reviews=[])


class ReviewStorage(Storage):
    def __init__(
        self,
        path: Path = REVIEW_FILE,
        model=ReviewState,
        empty_state=create_empty_state,
    ):
        super().__init__(path, model, empty_state)


def read_storage(path: Path = REVIEW_FILE) -> ReviewState:
    return ReviewStorage(path=path).read()


def write_storage(state: ReviewState, path: Path = REVIEW_FILE) -> None:
    ReviewStorage(path=path).write(state)
