from typing import Any
from pathlib import Path
import json

def write_json_file(path: Path, data: object) -> None:
    """Сериализует словарь в JSON и записывает в файл."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)


def read_json_file(path: Path) -> Any:
    """Читает JSON-файл, возвращает python объект."""
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

    