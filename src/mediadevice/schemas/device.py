from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class DeviceInput(BaseModel):
    """Входная модель устройства с валидацией полей."""

    model_config = ConfigDict(  # НАСТРОЙКА МЕТАДАННЫХ МОДЕЛИ
        str_strip_whitespace=True,  # У ВСЕХ ПОЛЕЙ str ОБРЕЗАТЬ ПРОБЕЛЫ
        extra="forbid",  # ЗАПРЕЩАЕМ ДОПОЛНИТЕЛЬНЫЕ ПОЛЯ (422)
    )

    manufacturer: str = Field(min_length=1, max_length=100)
    model: str = Field(min_length=1, max_length=150)
    release_year: int = Field(
        ge=1900, le=datetime.now().year
    )  # Год выпуска от 1900 до текущего года включительно
    specifications: dict = dict()


# Создаём отдельную модель для ответа, чтобы не возвращать пользователю поле id при создании устройства
# При этом наследуемся от DeviceInput, чтобы не дублировать поля
class Device(DeviceInput):
    """Модель устройства с id для ответа клиенту."""

    id: int = Field(ge=1)
