from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field

from mediadevice.handlers.storage.base import Storage
from mediadevice.schemas.category import Category

# ----------------------- Путь к файлу -----------------------------
CATEGORY_FILE = Path(__file__).resolve().parents[2] / "data" / "categories.json"


# ----------------------- Схема всего файла -----------------------
class CategoryState(BaseModel):
    """Содержимое JSON-файла: следующий id и список устройств."""

    model_config = ConfigDict(
        extra="forbid"  # Запрещает дополнительные поля
    )

    categories: list[Category] = Field(default_factory=list)


class CategoryStorage(Storage):
    def __init__(
        self,
        path: Path = CATEGORY_FILE,
        model=CategoryState,
        empty_state=CategoryState(categories=[]),
    ):
        super().__init__(path, model, empty_state)
