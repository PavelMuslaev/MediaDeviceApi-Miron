# uv run pytest
from pathlib import Path
from typing import Any, Iterator

import pytest
from fastapi.testclient import TestClient

from mediadevice import main as api
from mediadevice.handlers.device import storage


# FIXTURES: подготовка окружения и исходных данных.
# pytest сам вызывает функцию-fixture, если тест указывает её имя в аргументах.
# Аннотация типа помогает редактору; связывание происходит по имени аргумента.
# По умолчанию scope="function": каждый тест получает новую подготовку.
@pytest.fixture
def storage_path(tmp_path: Path) -> Path:
    """(ФЕЙКОВЫЙ) Путь к отдельному файлу каждого теста. Сам файл еще не создаётся."""
    return tmp_path / "data" / "devices.json"


@pytest.fixture
def laptop_payload() -> dict[str, Any]:
    return {
        "manufacturer": "Lenovo",
        "model": "ThinkPad T14",
        "release_year": 2024,
        "specifications": {
            "ram_gb": 16,
            "storage_gb": 512,
        },
    }


@pytest.fixture
def phone_payload() -> dict[str, Any]:
    return {
        "manufacturer": "Samsung",
        "model": "Galaxy S24",
        "release_year": 2024,
        "specifications": {"storage_gb": 256},
    }


@pytest.fixture
def client(
    storage_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> Iterator[TestClient]:
    """Клиент приложения, у которого чтение и запись направлены в tmp_file (ФЕЙКОВЫЙ ФАЙЛ)."""

    # В приложении есть read_storage оригинальный, он объявлен вот так:
    # def read_storage(path=DEVICE_FILE): ...

    # Значение аргумента уже сохранено при определении функции: path=DEVICE_FILE.
    # Поэтому monkeypatch.setattr(storage, "DEVICE_FILE", storage_path)
    # после импорта НЕ переключит существующий аргумент по умолчанию.
    # Вместо этого маленькие функции обёртки явно передают нужный путь:
    def read_test_storage() -> storage.DeviceStorageState:
        return storage.read_storage(path=storage_path)

    def write_test_storage(state: storage.DeviceStorageState) -> None:
        storage.write_storage(state=state, path=storage_path)

    # main.py использует 'from ... storage import read_storage, write_storage'.
    # Обработчики пути ищут эти имена в своём модуле main, поэтому меняем наш псевдоним api.
    # Сам модуль storage не подменяем: его валидация, json.load()/dump()
    # и запись на диск работают по настоящему (ЭТО НАМ НУЖНО, ДАЖЕ В ТЕСТАХ).
    # При первом чтении storage.read_storage сам вызывает настоящий
    # write_storage(state, path) с переданным путём - это безопасно.
    # target (1 параметр) = модуль, в котором мы хотим совершить подмену
    # name (2 параметр) = что мы хотим подменить
    # value (3 параметр) = на что мы хотим подменить
    monkeypatch.setattr(api, "read_storage", read_test_storage)
    monkeypatch.setattr(api, "write_storage", write_test_storage)

    # monkeypatch - временная замена двух ссылок на настоящие функции (ПОЧТИ КАК Mock).
    # После теста pytest автоматически восстановит заменённые ссылки.
    # Эта фикстура связана с нынешней организацией кода: ПРИ ПЕРЕНОСЕ КОДА routers
    # НУЖНО НЕ ЗАБЫТЬ ПОМЕНЯТЬ МЕСТО ПОДМЕНЫ.

    with TestClient(api.app, raise_server_exceptions=True) as test_client:
        # До yield идёт подготовка, значение (ТЕСТОВЫЙ КЛИЕНТ) отдаётся тесту.
        # После завершения теста выполнение продолжится после yield,
        # и with закроет клиента (УДАЛИТ ЕГО).
        # Стандартное raise_server_exceptions=True полезно:
        # неожиданная ошибка приложения даст traceback + 500, а не только ответ 500.
        yield test_client


def create_device(client: TestClient, device_json: dict[str, Any]) -> dict[str, Any]:
    response = client.post("/devices", json=device_json)
    assert response.status_code == 201, response.text
    return response.json()


def test_post_created_device_without_initial_get(
    client: TestClient, storage_path: Path, laptop_payload: dict[str, Any]
) -> None:
    """Первый запрос - POST; сервер сам создаёт хранилище и назначает ID."""
    # Утверждаем что пути не существует
    assert not storage_path.exists()

    # json = превращает Python словарь в тело JSON запроса.
    response = client.post("/devices", json=laptop_payload)
    # assert response.status_code == 201 утверждает, что статус код в ответе будет 201
    # а response.text что вернется любой текст
    assert response.status_code == 201, response.text

    created_device = response.json()
    assert created_device == {**laptop_payload, "id": 1}
    assert storage_path.is_file()

    # Правильный ответ POST еще не доказывает, что запись сохранена.
    # Новый GET заставит существующее приложение прочитать фейковый файл для
    # текущей ссесии клиента:
    response = client.get("devices/1")
    assert response.status_code == 200, response.text
    assert response.json() == created_device


def test_two_posts_different_device(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    first = create_device(client, laptop_payload)
    second = create_device(client, phone_payload)

    # Начинаем с пустого хранилища.
    # Проверка посмотрит, правильно ли отработает next_id += 1,
    # для второго устройства.
    assert first == {**laptop_payload, "id": 1}
    assert second == {**phone_payload, "id": 2}

    # Получаем все устройства
    devices = client.get("devices")
    # Утверждаем что пришло два устройства
    assert len(devices.json()) == 2
    # Утверждаем что ответ JSON пришел в формате двух устройств
    assert devices.json() == [first, second]


def test_get_second_device(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    # Создали первое устройство и записали в хранилище
    create_device(client, laptop_payload)
    # Создали второе устройство и записали в хранилище
    second_device = create_device(client, phone_payload)

    # Получили второе устройство
    response = client.get("/devices/2")
    # Утверждаем что статус код ответа должен быть 200,
    # И что в ответе пришел хоть какой-то текст
    assert response.status_code == 200, response.text
    # Утверждаем что мы записали второе устройство
    assert response.json() == second_device


def test_get_not_found_device(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    create_device(client, laptop_payload)
    create_device(client, phone_payload)

    response = client.get("/devices/999999999")
    assert response.status_code == 404, response.text
    assert "detail" in response.json()


def test_patch_success(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    first_device = create_device(client, laptop_payload)
    create_device(client, phone_payload)

    response = client.patch("/devices/1", json={"model": "ThinkPad T777"})
    first_device.update(model="ThinkPad T777")

    assert response.status_code == 200, response.text
    assert response.json() == first_device


def test_patch_empty_body(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    create_device(client, laptop_payload)
    second_device = create_device(client, phone_payload)

    response = client.patch("/devices/2", json={})
    assert response.status_code == 200, response.text
    assert response.json() == second_device


@pytest.mark.parametrize(
    "changes",
    [
        {"manufacturer": None},
        {"model": None},
        {"realese_year": None},
        {"specifications": None},
        {"id": 99},
        {"unknown": True},
        {"realese_year": 1899},
        {"realese_year": 2070},
    ],
)
def test_patch_invalid_data(
    client: TestClient,
    changes: dict["str", Any],
    laptop_payload: dict[str, Any],
    phone_payload: dict[str, Any],
) -> None:
    first_device = create_device(client, laptop_payload)
    create_device(client, phone_payload)

    response = client.patch("/devices/1", json=changes)
    assert response.status_code == 422, response.text
    assert "detail" in response.json()

    response = client.get("/devices/1")
    assert response.json() == first_device


def test_delete(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    create_device(client, laptop_payload)
    second_device = create_device(client, phone_payload)

    response = client.delete("/devices/2")
    assert response.status_code == 204, response.content == b""
    assert response.status_code == 404, response.text

    response = client.get("/devices/2")
    assert response.json() == second_device


def test_delete_id(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    first_device = create_device(client, laptop_payload)
    create_device(client, phone_payload)

    response = client.delete("/devices/1")

    response = client.get("/devices/1")
    assert response.json() == first_device
