import json
from typing import Any, Callable
from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field


class BaseState(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    next_id: int = Field(ge=1)


class Storage:
    def __init__(
        self, path: Path, model: type[BaseModel], empty_state: Callable[[], BaseModel]
    ):
        self.path = path
        self.model = model
        self.empty_state = empty_state()

    def read(self) -> BaseModel:
        """Прочитать хранилище; при отсутвии файла создать пустое хранилище."""
        try:
            with open(self.path, "r", encoding="utf-8") as file:
                raw_data: dict[str, Any] = json.load(file)
        except FileNotFoundError:
            self.write(self.empty_state)
            return self.empty_state
        else:
            return self.model.model_validate(raw_data)  # Из словаря в Pydantic-модель

    # ----------------------- Сохранение файла -----------------------
    def write(self, state) -> None:
        if not isinstance(state, self.model):
            raise TypeError

        self.path.parent.mkdir(parents=True, exist_ok=True)

        with open(self.path, "w", encoding="utf-8") as file:
            json.dump(state.model_dump(), file, indent=4, ensure_ascii=False)
