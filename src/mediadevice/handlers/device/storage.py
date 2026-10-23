from pathlib import Path

from mediadevice.schemas.device import DeviceInput, Device
from mediadevice.handlers.files import read_json_file, write_json_file

class StorageDevice:
    # storage.py находится в src/mediadevice/handlers/device/
    FILE_PATH = Path(__file__).resolve().parents[2] / "data" / "devices.json"

    @classmethod
    def load_device(cls) -> list[Device]:
        data_file = read_json_file(cls.FILE_PATH)
        return [Device.model_validate(device) for device in data_file["devices"]]

    @classmethod
    def save_device(cls, device: DeviceInput) -> None:
        data_file = read_json_file(cls.FILE_PATH)
        next_id = data_file["next_id"]

        current_device = Device(id=next_id, **device.model_dump()).model_dump()

        data_file["devices"].append(current_device)
        data_file["next_id"] += 1
        write_json_file(cls.FILE_PATH, data_file)


