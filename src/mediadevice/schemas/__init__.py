from pydantic import BaseModel, ConfigDict


class BaseSchema(BaseModel):
    """Общие правила входных и выходных схем, без полей устройства."""

    model_config = ConfigDict(
        # str_strip_whitespace - обрезать пробелы у str
        str_strip_whitespace=True,
        # Нам важно, чтобы валидатор ниже выполнялся для ПЕРЕДАННЫХ значений,
        # но не для служебного None, подставленного за отсутствующее поле.
        # False — стандартное поведение Pydantic, здесь указано явно.
        # validate_default - следует ли валидировать значения во время валидации - False
        validate_default=False,
        # Опечатка вроде manufaturer должна давать ошибку, а не игнорироваться.
        # Благодаря этому id также запрещён в DeviceCreate и DeviceUpdate:
        # в этих схемах такого поля нет.
        # extra="forbid" - запрещает дополнительные поля
        extra="forbid",
    )
