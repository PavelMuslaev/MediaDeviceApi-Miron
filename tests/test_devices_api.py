# uv run pytest
from collections.abc import Iterator
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from mediadevice import main as api
from mediadevice.api import device as api_device
from mediadevice.handlers.storage import read_device, write_device, DeviceState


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
    """Готовые данные ноутбука для тестов CRUD-эндпоинтов устройств."""
    return {
        "manufacturer": "Lenovo",
        "model": "ThinkPad T14",
        "release_year": 2024,
        "specifications": {
            "ram_gb": 16,
            "storage_gb": 512,
        },
        "category_id": 1,
    }


@pytest.fixture
def phone_payload() -> dict[str, Any]:
    """Готовые данные смартфона для тестов CRUD-эндпоинтов устройств."""
    return {
        "manufacturer": "Samsung",
        "model": "Galaxy S24",
        "release_year": 2024,
        "specifications": {"storage_gb": 256},
        "category_id": 1,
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
    def read_test_storage() -> DeviceState:
        return read_device(path=storage_path)

    def write_test_storage(state: DeviceState) -> None:
        write_device(state=state, path=storage_path)

    # main.py использует 'from ... storage import read_storage, write_storage'.
    # Обработчики пути ищут эти имена в своём модуле main, поэтому меняем наш псевдоним api.
    # Сам модуль storage не подменяем: его валидация, json.load()/dump()
    # и запись на диск работают по настоящему (ЭТО НАМ НУЖНО, ДАЖЕ В ТЕСТАХ).
    # При первом чтении storage.read_storage сам вызывает настоящий
    # write_storage(state, path) с переданным путём - это безопасно.
    # target (1 параметр) = модуль, в котором мы хотим совершить подмену
    # name (2 параметр) = что мы хотим подменить
    # value (3 параметр) = на что мы хотим подменить
    monkeypatch.setattr(api_device, "read_device", read_test_storage)
    monkeypatch.setattr(api_device, "write_device", write_test_storage)

    # monkeypatch - временная замена двух ссылок на настоящие функции (ПОЧТИ КАК Mock).
    # После теста pytest автоматически восстановит заменённые ссылки.
    # Эта фикстура связана с нынешней организацией кода: ПРИ ПЕРЕНОСЕ КОДА routers
    # НУЖНО НЕ ЗАБЫТЬ ПОМЕНЯТЬ МЕСТО ПОДМЕНЫ.

    with TestClient(api.app, raise_server_exceptions=True) as test_client:
        # До yield идёт подготовка, значение (ТЕСТОВЫЙ КЛИЕНТ) отдаётся тесту.
        # После завершения теста выполнение продолжится после yield,
        # и with закроет клиента (УДАЛИТ ЕГО).
        # Стандартное raise_server_exceptions=True полезно:
        # необработанное исключение приложения пробрасывается в тест.
        yield test_client


def create_device(client: TestClient, device_json: dict[str, Any]) -> dict[str, Any]:
    """Создает устройство."""
    # Создаем устройство по url и json
    response = client.post("/devices", json=device_json)
    # Проверяем статус 201; при ошибке показываем тело ответа.
    assert response.status_code == 201, response.text
    # Возвращаем ответ в виде json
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
    # response.text — сообщение при падении assert.
    assert response.status_code == 201, response.text

    created_device = response.json()
    # Утверждаем что созданное устройство laptop с id 1
    assert created_device == {**laptop_payload, "id": 1}
    # Проверка на автоматическое создания файла
    assert storage_path.is_file()

    # Правильный ответ POST еще не доказывает, что запись сохранена.
    # Новый GET заставит существующее приложение прочитать фейковый файл для
    # текущей ссесии клиента:
    response = client.get(f"devices/{created_device['id']}")
    # Проверяем статус 200; при ошибке показываем тело ответа.
    assert response.status_code == 200, response.text
    assert response.json() == created_device


def test_two_posts_different_device(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    """Тестирует создание двух разных устройств."""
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
    """Тестирует получение второго устройства."""
    # Создали первое устройство и записали в хранилище
    create_device(client, laptop_payload)
    # Создали второе устройство и записали в хранилище
    second_device = create_device(client, phone_payload)

    # Получили второе устройство
    response = client.get(f"/devices/{second_device['id']}")
    # Утверждаем что статус код ответа должен быть 200,
    # response.text выводится только при падении проверки.
    assert response.status_code == 200, response.text
    # Утверждаем что мы записали второе устройство
    assert response.json() == second_device


def test_get_not_found_device(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    """Тестирует устройство на несуществующий id."""
    create_device(client, laptop_payload)
    create_device(client, phone_payload)

    # Получаем несуществующий id
    response = client.get("/devices/999999999")
    # assert response.status_code == 404 утверждает, что статус код в ответе будет 404
    # response.text — сообщение при падении assert.
    assert response.status_code == 404, response.text
    # Утверждаем что подробная информация будет предоставлена к status_code
    assert "detail" in response.json()


def test_patch_success(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    """Тестирует успешное обновление устройства."""
    first_device = create_device(client, laptop_payload)
    create_device(client, phone_payload)

    # Частично изменяем первое устройство (модель)
    response = client.patch(
        f"/devices/{first_device['id']}", json={"model": "ThinkPad T777"}
    )
    # Старые данные изменяем на новые, обновляем модель на новую
    first_device.update(model="ThinkPad T777")

    # assert response.status_code == 200 утверждает, что статус код в ответе будет 200
    # response.text — сообщение при падении assert.
    assert response.status_code == 200, response.text
    # Утверждаем что в ответе пришло первое устройство
    assert response.json() == first_device

    # Получили первое устройство
    response = client.get(f"/devices/{first_device['id']}")
    # assert response.status_code == 200 утверждает, что статус код в ответе будет 200
    # response.text — сообщение при падении assert.
    assert response.status_code == 200, response.text
    # Утверждаем что в ответе пришло первое устройство
    assert response.json() == first_device


def test_patch_empty_body(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    """Тестирует передачу пустых полей при частичном обновлении."""
    create_device(client, laptop_payload)
    second_device = create_device(client, phone_payload)

    # Пытаемся изменить содержимое второго устройство на пустое поле
    response = client.patch(f"/devices/{second_device['id']}", json={})
    # assert response.status_code == 200 утверждает, что статус код в ответе будет 200
    # response.text — сообщение при падении assert.
    assert response.status_code == 200, response.text
    # Утверждаем что в ответе пришло второе устройство
    assert response.json() == second_device


# Пишем тесты в параметризации
@pytest.mark.parametrize(
    "changes",
    [
        {"manufacturer": None},
        {"model": None},
        {"release_year": None},
        {"specifications": None},
        {"id": 99},
        {"unknown": True},
        {"release_year": 1899},
        {"release_year": 3333},
    ],
)
def test_patch_invalid_data(
    client: TestClient,
    changes: dict[str, Any],
    laptop_payload: dict[str, Any],
    phone_payload: dict[str, Any],
) -> None:
    """Тестирует передачу некорректных полей при частичном обновлении."""
    first_device = create_device(client, laptop_payload)
    create_device(client, phone_payload)

    # Меняем данные первого устройства на некорретные
    response = client.patch(f"/devices/{first_device['id']}", json=changes)
    # assert response.status_code == 422 утверждает, что статус код в ответе будет 422
    # response.text — сообщение при падении assert.
    assert response.status_code == 422, response.text
    # Утверждаем что подробная информация будет предоставлена к status_code
    assert "detail" in response.json()

    # Получаем первое устройство
    response = client.get(f"/devices/{first_device['id']}")
    # Утверждаем что в ответе пришло первое устройство
    assert response.json() == first_device


def test_delete(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    """Тестирует удаление устройства."""
    first_device = create_device(client, laptop_payload)
    second_device = create_device(client, phone_payload)

    # Удаляем второе устройство
    response = client.delete(f"/devices/{second_device['id']}")
    # Проверяем успешное удаление: 204.
    # response.content == b"" проверяет отсутствие контента при возврате
    assert response.status_code == 204
    assert response.content == b""

    # Получаем первое устройство
    response = client.get(f"/devices/{first_device['id']}")
    # Утверждаем что в ответе пришло первое устройство
    assert response.json() == first_device


def test_delete_return404(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    """Тестирует удаление устройства по несуществующему id."""
    first_device = create_device(client, laptop_payload)
    create_device(client, phone_payload)

    # Удаляем первое устройство
    response = client.delete(f"/devices/{first_device['id']}")
    # Утверждаем, что при успешном удаление вернется 204
    assert response.status_code == 204

    # Получаем первое устройство
    response = client.get(f"/devices/{first_device['id']}")
    # Утверждаем, что в ответе пришел status code 404
    assert response.status_code == 404

    # Повторный DELETE того же устройства
    response = client.delete(f"/devices/{first_device['id']}")
    # Утверждаем, что в ответе пришел status code 404
    assert response.status_code == 404

    # Получаем несуществующий id
    response = client.get("/devices/999999999")
    # Утверждаем что в ответе пришел status code 404
    assert response.status_code == 404


def test_post_after_delete(
    client: TestClient, laptop_payload: dict[str, Any], phone_payload: dict[str, Any]
) -> None:
    """Тестирует на неперезаписывающийся id."""
    first_device = create_device(client, phone_payload)
    second_device = create_device(client, laptop_payload)

    # Удаляем второе устройство
    response = client.delete(f"/devices/{second_device['id']}")

    # assert response.status_code == 204 утверждает, что статус код в ответе будет 204
    # response.text — сообщение при падении assert.
    assert response.status_code == 204, response.text

    third_device = create_device(client, laptop_payload)

    # Утверждаем что id третьего устройства равно 3
    assert third_device["id"] == 3
    # Утверждаем что id третьего устройства больше чем у первого и второго
    assert third_device["id"] > max(first_device["id"], second_device["id"])
    # Получаем устройства
    response = client.get("/devices")
    # assert response.status_code == 200 утверждает, что статус код в ответе будет 200
    # response.text — сообщение при падении assert.
    assert response.status_code == 200, response.text
    # Утверждаем что в ответе пришло первое и третье устройство
    assert response.json() == [first_device, third_device]
