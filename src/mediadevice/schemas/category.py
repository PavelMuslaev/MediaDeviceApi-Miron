from pydantic import Field

from mediadevice.schemas import BaseSchema


class CategoryCreate(BaseSchema):
    # pattern - шаблон строки (Задаём его регулярным выражением).
    # Здесь первый символ - латинская строчная буква,
    # дальше допускаются латинские буквы, цифры и дефис (пробел не подходит).
    # ^ - обозначает начало строки
    # * - (Квантификатор) 0 или более символов
    # $ - обозначает конец строки
    # TODO: сделать авто сборку code из name
    code: str = Field(pattern=r"^[a-z][a-z0-9-]*$")
    name: str = Field(min_length=1)


# id=1, code="laptops" для URL, name="Ноутбуки" для пользователя.
# Нажал на кнопку: [НОУТБУКИ] -> category=laptops, а в Query (url) записалось на английском
class CategoryRead(CategoryCreate):
    """Справочник допустимых категорий."""
    id: int = Field(ge=1)

