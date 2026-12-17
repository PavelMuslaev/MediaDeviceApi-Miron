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


def create_empty_state() -> CategoryState:
    return CategoryState(categories=[])


class CategoryStorage(Storage):
    def __init__(
        self,
        # Параметр path: Экземпляр класса Path
        path: Path = CATEGORY_FILE,
        # Параметр empty_state: Сам класс CategoryState
        model: type[CategoryState] = CategoryState,
        # Параметр empty_state: Экземпляр класса CategoryState
        empty_state: CategoryState = create_empty_state,
    ):
        super().__init__(path, model, empty_state)


def read_storage(path: Path = CATEGORY_FILE) -> CategoryState:
    return CategoryStorage(path=path).read()


def write_storage(
    state: CategoryState,
    path: Path = CATEGORY_FILE,
) -> None:
    CategoryStorage(path=path).write(state)
