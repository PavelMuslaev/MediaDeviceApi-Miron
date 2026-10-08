from pathlib import Path
import json
from datetime import datetime
from typing import Annotated

from fastapi import FastAPI, HTTPException, Path
from pydantic import BaseModel, Field, ConfigDict


app = FastAPI()

# TODO: Если файл повреждён, ошибка явно видна; файл не перезаписывается пустыми данными.
# TODO: Предусмотренные 404 также отрази в документации маршрутов.
# TODO: Путь к хранилищу не зависит от текущей рабочей директории процесса.
# TODO: Рабочие данные не коммить. Минимальный шаблон можно хранить отдельно, например data/devices.example.json; 
# способ первоначального запуска опиши в README.
# TODO: Достаточно небольших модулей для создания приложения, маршрутов, схем и файлового 
# ввода-вывода внутри существующего пакета. Имена модулей и конкретную реализацию выбери самостоятельно.



class DeviceInput(BaseModel):
    model_config = ConfigDict( # НАСТРОЙКА МЕТАДАННЫХ МОДЕЛИ
        str_strip_whitespace=True, # У ВСЕХ ПОЛЕЙ str ОБРЕЗАТЬ ПРОБЕЛЫ
        extra="forbid"             # ЗАПРЕЩАЕМ ДОПОЛНИТЕЛЬНЫЕ ПОЛЯ (422)
    )

    manufacturer: str = Field(min_length=1, max_length=100)
    model: str = Field(min_length=1, max_length=150)
    release_year: int = Field(ge=1900, le=datetime.now().year)
    specifications: dict = dict()


class Device(DeviceInput):
    id: int = Field(ge=1)
    


@app.get("/devices")
async def get_devices() -> list[Device]:  # ФУНКЦИЯ ОБРАБОТЧИК ПУТИ
    # Если файл повреждён, ошибка явно видна; файл не перезаписывается пустыми данными.
    # Путь к хранилищу не зависит от текущей рабочей директории процесса.
    # Рабочие данные не коммить. Минимальный шаблон можно хранить отдельно, например data/devices.example.json;
    #  способ первоначального запуска опиши в README.
    path = Path("src\mediadevice\data\devices.json")

    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except FileNotFoundError:
        data = {"next_id": 1, "devices": []}
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=4, ensure_ascii=False)

    devices = data["devices"]
    return sorted(devices, key=lambda device: device["id"])


@app.get("/devices/{device_id}")
async def get_device(device_id: Annotated[int, Path(ge=1)]) -> Device:
    path = Path("src\mediadevice\data\devices.json")

    with open(path, "r", encoding="utf-8") as f:
        devices = json.load(f)["devices"]

    for device in devices:
        if device_id == device["id"]:
            return device

    raise HTTPException(status_code=404, detail='Такого id не найдено')
    


@app.post("/devices")
async def create_device(data_device: DeviceInput):
    path = Path("src\mediadevice\data\devices.json")

    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
        next_id = data["next_id"]

    # КОНВЕРТИРУЕМ ЭКЗЕМПЛЯР КЛАССА В СЛОВАРЬ
    new_device = Device(id=next_id, **data_device.model_dump())
    new_device = new_device.model_dump()
    
    data["devices"].append(new_device)
    data["next_id"] += 1

    with open(path, "w", encoding="utf-8") as f:
        data = json.dump(data, f, ensure_ascii=False, indent=4)


@app.patch("/devices/{device_id}")
async def update_device(device_id: Annotated[int, Path(ge=1)], data_device: DeviceInput):
    path = Path("src\mediadevice\data\devices.json")

    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)

    for device in data["devices"]:
        if device["id"] == device_id:
            device.update(data_device.model_dump())
            break
    else:
        raise HTTPException(status_code=404, detail="Устройство не найдено")

    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)


@app.delete("/devices/{device_id}")
async def delete_device(device_id: Annotated[int, Path(ge=1)]):
    path = Path("src\mediadevice\data\devices.json")

    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)

    for device in data["devices"]:
        if device["id"] == device_id:
            data["devices"].remove(device)
            break
    else:
        raise HTTPException(status_code=404, detail="Устройство не найдено")

    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)
