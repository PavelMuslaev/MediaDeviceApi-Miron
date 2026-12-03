import json
from typing import Annotated

from fastapi import FastAPI, HTTPException, Path

from mediadevice.handlers.device.storage import (
    read_storage,
    write_storage,
)
from mediadevice.schemas.device import DeviceCreate, DeviceRead, DeviceUpdate

app = FastAPI(title="Media Device - Каталог.")

# Обращение к серверу: "Покажи мне ноутбуки отсортированные в порядке убывания по году выпуска: "
# GET /devices?category=laptops&sort=release_year&order=desc
# До знака ? стоит путь к списку устройств. После ? идут параметры запроса (Query-params):
# пары имя=значения, разделяются & (амперсандом).

@app.get("/devices", responses={500: {"description": "Неверная структура ответа"}})
def get_devices() -> list[DeviceRead]:  # ФУНКЦИЯ ОБРАБОТЧИК ПУТИ
    """Возвращает список всех устройств, отсортированный по id."""
    # Если файл повреждён, ошибка явно видна; файл не перезаписывается пустыми данными.
    try:
        storage = read_storage()
    except json.JSONDecodeError:  # НЕ ПОЛУЧИЛОСЬ ПРЕОБРАЗОВАТЬ-СЕРИАЛИЗОВАТЬ ДАННЫЕ ФАЙЛА В JSON (НЕКОРРЕКТНЫЕ ДАННЫЕ ВНУТРИ ФАЙЛА)
        raise HTTPException(status_code=500, detail="Неверная структура ответа")

    return sorted(storage.devices, key=lambda device: device.id)


@app.get(
    "/devices/{device_id}", responses={404: {"description": "Такого id не найдено"}}
)  # {device_id} - Path Parameter
# Используем современную аннотацию Annotated для проверки на int, и внутри Annotated'а засовываем Path,
# чтобы проверить, что id больше или равно 1
def get_device(device_id: Annotated[int, Path(ge=1)]) -> DeviceRead:
    """Возвращает устройство по id или 404, если не найдено."""
    storage = read_storage()

    for device in storage.devices:
        if device.id != device_id:
            continue

        return device

    raise HTTPException(status_code=404, detail="Устройство под таким id не найдено.")


@app.post("/devices", status_code=201)
def create_device(create_device: DeviceCreate) -> DeviceRead:
    """Создаёт новое устройство с автоматическим id и сохраняет в файл."""
    # Читаю хранилище с устройствами
    storage = read_storage()

    # Получаю следующий id из хранилища
    next_id = storage.next_id
    # В новое устройство записываю следующий id и распаковываю переданное пользователем устройство
    new_device = DeviceRead(id=next_id, **create_device.model_dump())
    # Добавляю в хранилище новое устройство
    storage.devices.append(new_device)
    # Увеличиваю id для следующего устройства
    storage.next_id += 1

    # Записываю обновленное хранилище
    write_storage(storage)

    return new_device


@app.patch(
    "/devices/{device_id}",
    responses={404: {"description": "Устройство с таким id не найдено"}},
)  # {device_id} - Path Parameter
# Используем современную аннотацию Annotated для проверки на int, и внутри Annotated'а засовываем Path,
# чтобы проверить, что id больше или равно 1
def update_device(
    device_id: Annotated[int, Path(ge=1)], new_device: DeviceUpdate
) -> DeviceRead:
    """Частично обновляет данные устройства по id или 404, если не найдено."""
    storage = read_storage()

    # Перебираем индексы и устройства и даем им свою нумерацию, и если id устройства
    # не совпадает с id устройства то пропускаем это устройство
    for index, device in enumerate(storage.devices):
        if device.id != device_id:
            continue

        # Превращаем текущее устройство из Pydantic-модели в словарь
        current_device = device.model_dump()
        # Превращаем новое устройство из Pydantic-модели в словарь
        # exclude_none=True - Исключать None? ДА!
        new_device = new_device.model_dump(exclude_none=True)

        # Обновляем старые данные и объединяем их с новыми
        current_device.update(new_device)

        # Текущее устройство по индексу превращаем из словаря в Pydantic-модель
        storage.devices[index] = DeviceRead.model_validate(current_device)

        # Обновляем хранилище
        write_storage(storage)

        # Возвращаем текущее устройство
        return current_device

    # Если устройства под таким id не найдено - вернем статус код 404.
    raise HTTPException(status_code=404, detail="Устройство под таким id не найдено.")


@app.delete(
    "/devices/{device_id}",
    status_code=204,
    responses={404: {"description": "Такого id не найдено"}},
)
def delete_device(device_id: Annotated[int, Path(ge=1)]) -> None:
    """Удаляет устройство по id или 404, если не найдено"""
    # Читаю хранилище с устройствами
    storage = read_storage()

    # Перебираю устройства из хранилища и если устройства с таким id нету, то скипаем его
    for device in storage.devices:
        if device.id != device_id:
            continue

        # Убираем из хранилища устройство, если устройство с таким id найдено
        storage.devices.remove(device)
        # Записываем обновленное хранилище
        write_storage(storage)

        return

    # Вызываем статус код 404, если устройство под таким id не найдено
    raise HTTPException(status_code=404, detail="Устройство под таким id не найдено.")
