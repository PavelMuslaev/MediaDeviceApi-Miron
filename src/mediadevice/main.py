from mediadevice.schemas.device import DeviceInput, Device
from mediadevice.handlers.files import read_json_file, write_json_file
from mediadevice.handlers.device.search import search_device_by_id

from pathlib import Path as Pathlib
import json
from typing import Annotated

from fastapi import FastAPI, HTTPException, Path


app = FastAPI()

# АВТОМАТИЧЕСКОЕ ПОЛУЧЕНИЕ ТЕКУЩЕЙ ДИРЕКТОРИИ
DEVICE_FILE = Pathlib(__file__).parent / "data" / "devices.json"


@app.get("/devices", responses={500: {"description": "Неверная структура ответа"}})
async def get_devices() -> list[Device]:  # ФУНКЦИЯ ОБРАБОТЧИК ПУТИ
    """Возвращает список всех устройств, отсортированный по id."""
    # Если файл повреждён, ошибка явно видна; файл не перезаписывается пустыми данными.
    try:
        data = read_json_file(DEVICE_FILE)
    except FileNotFoundError:
        data = {"next_id": 1, "devices": []}
        with open(DEVICE_FILE, "w", encoding="utf-8") as f:
            json.dump(
                data, f, indent=4, ensure_ascii=False
            )  # Сериализация Python-объекта (словаря) в JSON
    except json.JSONDecodeError:  # НЕ ПОЛУЧИЛОСЬ ПРЕОБРАЗОВАТЬ-СЕРИАЛИЗОВАТЬ ДАННЫЕ ФАЙЛА В JSON (НЕКОРРЕКТНЫЕ ДАННЫЕ ВНУТРИ ФАЙЛА)
        raise HTTPException(status_code=500, detail="Неверная структура ответа")

    devices = data["devices"]
    return sorted(devices, key=lambda device: device["id"])


@app.get(
    "/devices/{device_id}", responses={404: {"description": "Такого id не найдено"}}
)  # {device_id} - Path Parameter
# Используем современную аннотацию Annotated для проверки на int, и внутри Annotated'а засовываем Path,
# чтобы проверить, что id больше или равно 1
async def get_device(device_id: Annotated[int, Path(ge=1)]) -> Device:
    """Возвращает устройство по id или 404, если не найдено."""
    with open(DEVICE_FILE, "r", encoding="utf-8") as f:
        devices = json.load(f)[
            "devices"
        ]  # Десериализуем из Json'а в Python по ключу "devices"

    # Прокручиваем список устройств и смотрим, чтобы такой id был у устройства.
    for device in devices:
        if device_id == device["id"]:
            return device

    # Если такого id нет, то говорим об этом пользователю, и возвращаем статус код 404.
    raise HTTPException(status_code=404, detail="Такого id не найдено")


@app.post("/devices", status_code=201)
async def create_device(data_device: DeviceInput) -> Device:
    """Создаёт новое устройство с автоматическим id и сохраняет в файл."""
    with open(DEVICE_FILE, "r", encoding="utf-8") as f:
        data = json.load(f)  # Десериализация из Json'а в Python
        next_id = data["next_id"]

    # КОНВЕРТИРУЕМ ЭКЗЕМПЛЯР КЛАССА В СЛОВАРЬ
    new_device = Device(id=next_id, **data_device.model_dump())
    new_device = new_device.model_dump()

    data["devices"].append(new_device)
    data["next_id"] += 1

    with open(DEVICE_FILE, "w", encoding="utf-8") as f:
        data = json.dump(
            data, f, ensure_ascii=False, indent=4
        )  # В переменную data сохраняем результат сериализации из Python'а в Json
    return new_device

@app.patch(
    "/devices/{device_id}",
    responses={404: {"description": "Устройство с таким id не найдено"}},
)  # {device_id} - Path Parameter
# Используем современную аннотацию Annotated для проверки на int, и внутри Annotated'а засовываем Path,
# чтобы проверить, что id больше или равно 1
async def update_device(
    device_id: Annotated[int, Path(ge=1)], data_device: DeviceInput
):
    """Частично обновляет данные устройства по id или 404, если не найдено."""
    with open(DEVICE_FILE, "r", encoding="utf-8") as f:
        data = json.load(
            f
        )  # В переменную data сохраняем результат десериализации из Json'а в Python

    # Перебираем устройства, если такое id у устройства есть, то обновляем его данные
    # Если ключ уже существовал, то его значение перезаписывается, если ключа не было
    # то он добавляется (делает метод .update)
    
    for device in data["devices"]:
        if device["id"] == device_id:
            device.update(data_device.model_dump(exclude_unset=True))
            break
    else:  # Сработает если break не разу не сработал
        # Если такого id нет, то говорим об этом пользователю, и возвращаем статус код 404.
        raise HTTPException(status_code=404, detail="Устройство с таким id не найдено")

    with open(DEVICE_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)


@app.delete(
    "/devices/{device_id}", status_code=204, responses={404: {"description": "Такого id не найдено"}}
)
async def delete_device(device_id: Annotated[int, Path(ge=1)]):
    """Удаляет устройство по id или 404, если не найдено"""
    with open(DEVICE_FILE, "r", encoding="utf-8") as f:
        data = json.load(
            f
        )  # В переменную data сохраняем результат десериализации из Json'а в Python

    for device in data["devices"]:
        if device["id"] == device_id:
            data["devices"].remove(device)
            break
    else:  # Сработает если break не разу не сработал
        # Если такого id нет, то говорим об этом пользователю, и возвращаем статус код 404.
        raise HTTPException(status_code=404, detail="Такого id не найдено")

    with open(DEVICE_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)
