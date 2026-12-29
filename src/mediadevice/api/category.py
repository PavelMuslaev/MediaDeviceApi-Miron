from typing import Annotated

from slugify import slugify
from fastapi import APIRouter, HTTPException, Path

from mediadevice.handlers.storage import read_category, write_category, CategoryState
from mediadevice.schemas.category import CategoryRead, CategoryCreate

router = APIRouter(prefix="/categories", tags=["categories"])


def find_category_by_id(category_id: int, storage: CategoryState) -> CategoryRead:
    for category in storage.categories:
        if category.id == category_id:
            return category

    raise HTTPException(404, detail="id категории не найдено.")


@router.get("")
def get_categories() -> list[CategoryRead]:
    return read_category().categories


@router.get("/{category_id}")
def get_category(category_id: Annotated[int, Path(ge=1)]) -> CategoryRead:
    storage = read_category()
    return find_category_by_id(category_id, storage)


@router.post("", status_code=201)
def create_category(new_category: CategoryCreate) -> CategoryRead:
    # Слаг (slug) в программировании — это человеко-понятный идентификатор,
    # который используется в URL-адресах для однозначной идентификации конкретного
    # объекта: статьи в блоге, продукта в интернет-магазине, страницы сайта и т.д..

    # Slug — короткий код для фильтра. Например, «Умные часы» → umnye-chasy.
    slug = slugify(new_category.name)

    storage = read_category()

    # any - если хоть один вернул True, то any вернёт True
    if any(category.slug == slug for category in storage.categories):
        raise HTTPException(
            409,
            detail="Такая категория уже существует.",
        )

    next_id = storage.next_id
    new_category = CategoryRead(id=next_id, **new_category.model_dump(), slug=slug)
    storage.categories.append(new_category)
    storage.next_id += 1

    write_category(storage)
    return new_category


@router.patch("/{category_id}")
def update_category(
    category_id: Annotated[int, Path(ge=1)], changes: CategoryCreate
) -> CategoryRead:
    storage = read_category()
    category = find_category_by_id(category_id=category_id, storage=storage)
    slug = slugify(changes.name)

    # TODO: СЛАГ И ОБНОВЛЕНИЯ ХРАНИЛИЩА
    if any(category.slug == slug for category in storage.categories):
        raise HTTPException(
            409,
            detail="Такая категория уже существует.",
        )

    category.name = changes.name
    category.slug = slug

    write_category(storage)
    return category


@router.delete("/{category_id}", status_code=204)
def delete_category(category_id: Annotated[int, Path(ge=1)]):
    storage = read_category()

    category = find_category_by_id(category_id=category_id, storage=storage)
    # TODO: ПРОБЛЕМА СВЯЗАННЫХ ДЕВАЙСОВ (УЯЗВИМОСТЬ)
    storage.categories.remove(category)
    write_category(category)
