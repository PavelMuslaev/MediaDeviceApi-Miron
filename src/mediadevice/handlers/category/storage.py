import json
from pathlib import Path
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from mediadevice.schemas.category import Category

# ----------------------- Путь к файлу -----------------------------
DEVICE_FILE = Path(__file__).resolve().parents[2] / "data" / "categories.json"

# ----------------------- Схема всего файла -----------------------
class CategoryStorageState(BaseModel):
    """Содержимое JSON-файла: следующий id и список устройств."""

    model_config = ConfigDict(
        extra="forbid"  # Запрещает дополнительные поля
    )

    categories: list[Category] = Field(default_factory=list)

# ----------------------- Чтение всего файла -----------------------
def read_storage(path: Path = DEVICE_FILE) -> CategoryStorageState:
    """Прочитать хранилище; при отсутвии файла создать пустое хранилище."""
    try:
        with open(path, "r", encoding="utf-8") as file:
            raw_data: dict[str, Any] = json.load(file)
    except FileNotFoundError:
        state = CategoryStorageState(categories=[])
        write_storage(state, path)
        return state

    return CategoryStorageState.model_validate(raw_data)  # Из словаря в Pydantic-модель


# ----------------------- Сохранение файла -----------------------
def write_storage(state: CategoryStorageState, path: Path = DEVICE_FILE) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)

    with open(path, "w", encoding="utf-8") as file:
        json.dump(state.model_dump(), file, indent=4, ensure_ascii=False)
