from pathlib import Path
from typing import Callable

from mediadevice.handlers.storage.base import Storage, BaseState
from mediadevice.schemas.review import Review

# ----------------------- Путь к файлу -----------------------------
REVIEW_FILE = Path(__file__).resolve().parents[2] / "data" / "reviews.json"


# ----------------------- Схема всего файла -----------------------
class ReviewState(BaseState):
    """Содержимое JSON-файла: следующий id и список обзоров."""

    reviews: list[Review]


def create_empty_state() -> ReviewState:
    return ReviewState(reviews=[])


class ReviewStorage(Storage):
    def __init__(
        self,
        path: Path = REVIEW_FILE,
        model: type[ReviewState] = ReviewState,
        empty_state: Callable[[], ReviewState] = create_empty_state,
    ):
        super().__init__(path, model, empty_state)


def read_storage(path: Path = REVIEW_FILE) -> ReviewState:
    return ReviewStorage(path=path).read()


def write_storage(state: ReviewState, path: Path = REVIEW_FILE) -> None:
    ReviewStorage(path=path).write(state)
