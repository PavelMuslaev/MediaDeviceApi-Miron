from datetime import datetime
from typing import Any

from pydantic import Field, field_validator

from mediadevice.schemas import BaseSchema


# Максимальный год устройства, на который можно сделать обзор
CURRENT_YEAR = datetime.now().year
# Минимальный год устройства, на который можно сделать обзор
MIN_CREATE_DEVICE = 1900


class DeviceCreate(BaseSchema):
    """Тело будущего POST: клиент сообщает данные, сервер назначает id."""

    manufacturer: str = Field(min_length=1, max_length=100)
    model: str = Field(min_length=1, max_length=150)
    release_year: int = Field(ge=MIN_CREATE_DEVICE, le=CURRENT_YEAR)
    # default_factory ясно показывает: при пропуске поля создаём новый {}.
    specifications: dict[str, Any] = {}

    # Если храниться null (None) - значит, категория еще не назначена.
    # Поле category_id указывает на поле id из класса (таблицы) Category
    category_id: int = Field(ge=1)


class DeviceRead(DeviceCreate):
    """Полное устройство для ответа клиенту и проверки сохранённой записи."""

    # Наследуем обычные поля, добавляем серверный идентификатор.
    # В ответе на создание id ОБЯЗАТЕЛЬНО возвращается клиенту.
    id: int = Field(ge=1)


class DeviceUpdate(BaseSchema):
    """Все поля можно пропустить, но явно переданный null запрещён."""

    # От DeviceCreate не наследуемся: у создания и изменения разные правила
    # обязательности.

    # "Можно пропустить" и "можно передать null" — разные свойства контракта.
    # = None делает поле необязательным при создании модели.
    # None внутри модели здесь — служебное значение пропущенного поля.
    # Явный null от клиента запрещает field_validator ниже.
    #
    # Известное учебное упрощение: из-за "| None" OpenAPI покажет null
    # как допустимый тип. Однако наш валидатор его отклоняет: фактически
    # {"model": null} даёт 422. Автоматическая документация не выводит
    # произвольные правила из кода валидатора.
    manufacturer: str | None = Field(default=None, min_length=1, max_length=100)
    model: str | None = Field(default=None, min_length=1, max_length=150)
    release_year: int | None = Field(
        default=None, ge=MIN_CREATE_DEVICE, le=CURRENT_YEAR
    )
    specifications: dict[str, Any] | None = None
    category_id: int | None = Field(default=None, ge=1)

    @field_validator(
        # mode="before" - сделать проверку до инициализации
        "manufacturer",
        "model",
        "release_year",
        "specifications",
        "category_id",
        mode="before",
    )
    @classmethod
    def reject_explicit_null(cls, value: Any) -> Any:
        # Для отсутствующего поля валидатор не вызывается, потому что
        # validate_default=False. Для явно переданного null вызывается
        # с value=None — поэтому мы можем отличить эти два случая.
        if value is None:
            raise ValueError("Поле можно пропустить, но нельзя явно передавать null!")

        return value
