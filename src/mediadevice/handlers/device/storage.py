import json
from pathlib import Path
from typing import Any

from pydantic import BaseModel, ConfigDict, Field



# from mediadevice.schemas.device import DeviceCreate, DeviceRead, DeviceUpdate



# ----------------------- Путь к файлу -----------------------------
# При размещении модуля mediadevice/handlers/device/storage.py
# parents[0] = handlers/device; parents[1] = handlers;
# parents[2] = mediadevice
# Поэтому получаем src/mediadevice/data/device.json

# Путь зависит от расположения модуля, а не от рабочей директоии терминала.
# При переносе модуля вычисление пути можно изменить - это не универсальный 
# способ найти корень любого проекта.

DEVICE_FILE = Path(__file__)
print(DEVICE_FILE)
print(DEVICE_FILE.resolve())
print(DEVICE_FILE.resolve().parent)
print(DEVICE_FILE.resolve().parents[2] / "data" / "devices.json")

# parent - вывести весь путь
# parents - получить путь справа налево не учитывая имя файл, а только папки.
# Т.е storage.py мы пропускаем, после storage.py идут папки:
# device - уровень 0, handlers - уровень 1, mediadevice - уровень 2
# Получается это: C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice
# И потом к этому мы прибавляем data/devices.json, и получается:
# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice\data\devices.json

# c:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice\handlers\device\storage.py
# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice\handlers\device\storage.py
# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice\handlers\device
# <WindowsPath.parents>
print()

for path in DEVICE_FILE.resolve().parents:
    print(path)

# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice\handlers\device
# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice\handlers
# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src\mediadevice
# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron\src
# C:\Users\RusikXan\Documents\MediaDeviceApi-Miron
# C:\Users\RusikXan\Documents
# C:\Users\RusikXan
# C:\Users
# C:\


# ----------------------- Схема всего файла -----------------------
class DeviceStorageState(BaseModel):
    """Содержимое JSON-файла: следующий id и список устройств."""
    model_config = ConfigDict(
        extra='forbid' # Запрещает дополнительные поля
    )

    # Здесь специально НЕТ значения по умолчанию.
    # Если существующий файл содержит {}, это ошибка структуры,
    # а не повод молча превратить его в пустой каталог.
    next_id: int = Field(ge=1)
    devices: list[DeviceRead]

    # Это схема внутреннего состояния, а не еще одна схема HTTP-запроса.
    # Pydantic проверит next_id и каждый элемент devices DeviceRead.
    # Обработчик получит state.devices - список моделей DeviceRead.
    # Поэтому достпуп к устройству идёт через device.id, а не device["id"].

    # КОНЕЧНО, ЕЩЕ ЕСТЬ ОГРАНИЧЕНИЯ, НО НУЖНО ПОНИМАТЬ, ЧТО ЭТО ЕЩЕ НЕ ПОЛНОЦЕННА БД,
    # А ПРОСТО МАЛЕНЬКИЙ, БЕДНЫЙ JSON-ФАЙЛИК, ОН ЕЩЕ МНОГОГО НЕ УМЕЕТ, НО ИСПРАВИМ :), НАПРИМЕР:

    # 1) СХЕМА НЕ ПРОВЕРЯЕТ УНИКАЛЬНОСТЬ ВСЕХ ID;
    # 2) next_id > max(id).





# ----------------------- Чтение всего файла -----------------------
def read_storage(path: Path = DEVICE_FILE) -> DeviceStorageState:
    """Прочитать хранилище; при отсутвии файла создать пустое хранилище."""

    # Значение по умолчанию вычисяется при определении функции (автоматически);
    # для другого фалй передавай path явно, не меняя глобальную константу.
    try:
        with open(path, 'r', encoding='utf-8') as file:
            raw_data: dict[str, Any] = json.load(file)
    except FileNotFoundError:
        # Только отсутствие файла означает "первый запуск".
        # Существующий пустой/повреждённый файл - другой случай!
        state = DeviceStorageState(next_id=1, devices=[])
        write_storage(state, path)
        return state

    return DeviceStorageState.model_validate(raw_data) # Из словаря в Pydantic-модель



# ----------------------- Сохранение файла -----------------------
def write_storage(state: DeviceStorageState, path: Path = DEVICE_FILE) -> None:
    with open(path, 'w', encoding='utf-8') as file:
        # allow_nan=False - не позволяет записать:
        # 1) NaN (not a number)
        # 2) Infinity 
        json.dump(
            state,
            path,
            indent=4,
            ensure_ascii=False,
            allow_nan=False
        )
    


float("inf")
float("-inf")








# from pathlib import Path

# from mediadevice.schemas.device import DeviceRead, DeviceUpdate
# from mediadevice.handlers.files import read_json_file, write_json_file

# class StorageDevice:
#     # storage.py находится в src/mediadevice/handlers/device/
#     FILE_PATH = Path(__file__).resolve().parents[2] / "data" / "devices.json"

#     @classmethod
#     def load_device(cls) -> list[DeviceRead]:
#         data_file = read_json_file(cls.FILE_PATH)
#         return [DeviceRead.model_validate(device) for device in data_file["devices"]]

#     @classmethod
#     def save_device(cls, device: DeviceUpdate) -> None:
#         data_file = read_json_file(cls.FILE_PATH)
#         next_id = data_file["next_id"]

#         current_device = DeviceRead(id=next_id, **device.model_dump()).model_dump()

#         data_file["devices"].append(current_device)
#         data_file["next_id"] += 1
#         write_json_file(cls.FILE_PATH, data_file)


