import json
from typing import Any
from pathlib import Path


class Storage:
    def __init__(self, path: Path, model, empty_state):
        self.path = path
        self.model = model
        self.empty_state = empty_state
    
    def read(self):
        """Прочитать хранилище; при отсутвии файла создать пустое хранилище."""
        try:
            with open(self.path, "r", encoding="utf-8") as file:
                raw_data: dict[str, Any] = json.load(file)
        except FileNotFoundError:
            self.write(self.empty_state, self.path)
            return self.empty_state
        else:
            return self.model.model_validate(raw_data)  # Из словаря в Pydantic-модель


    # ----------------------- Сохранение файла -----------------------
    def write(self, state):
        if not isinstance(state, self.model):
            raise TypeError

        self.path.parent.mkdir(parents=True, exist_ok=True)

        with open(self.path, "w", encoding="utf-8") as file:
            json.dump(state.model_dump(), file, indent=4, ensure_ascii=False)