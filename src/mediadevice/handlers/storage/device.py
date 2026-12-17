from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field

from mediadevice.handlers.storage.base import Storage
from mediadevice.schemas.device import DeviceRead


# ----------------------- Путь к файлу -----------------------------
# При размещении модуля mediadevice/handlers/device/storage.py
# parents[0] = handlers/device; parents[1] = handlers;
# parents[2] = mediadevice
# Поэтому получаем src/mediadevice/data/device.json

# Путь зависит от расположения модуля, а не от рабочей директоии терминала.
# При переносе модуля вычисление пути можно изменить - это не универсальный
# способ найти корень любого проекта.

DEVICE_FILE = Path(__file__).resolve().parents[2] / "data" / "devices.json"
print(DEVICE_FILE)
print(DEVICE_FILE.resolve())
print(DEVICE_FILE.resolve().parent.parent.parent / "data" / "devices.json")
print(DEVICE_FILE.resolve().parents[2] / "data" / "devices.json")

# parent - вывести родителя (parent) и его родителя (parent.parent) и т.д
# а parents выводит список родителей и мы можем вывести конкретного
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
class DeviceState(BaseModel):
    """Содержимое JSON-файла: следующий id и список устройств."""

    model_config = ConfigDict(
        extra="forbid"  # Запрещает дополнительные поля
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


def create_empty_state():
    return DeviceState(next_id=1, devices=[])


class DeviceStorage(Storage):
    def __init__(
        self,
        # Параметр path: Экземпляр класса Path
        path: Path = DEVICE_FILE,
        # Параметр model: Сам класс DeviceState
        model: type[DeviceState] = DeviceState,
        # Параметр empty_state: Экземпляр класса DeviceState
        empty_state: DeviceState = create_empty_state,
    ):
        super().__init__(path, model, empty_state)


def read_storage(path: Path = DEVICE_FILE) -> DeviceState:
    return DeviceStorage(path=path).read()


def write_storage(state: DeviceState, path: Path = DEVICE_FILE) -> None:
    DeviceStorage(path=path).write(state)
