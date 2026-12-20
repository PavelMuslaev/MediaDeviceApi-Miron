from typing import Annotated

from fastapi import APIRouter, Path

from mediadevice.handlers.storage import read_category
from mediadevice.schemas.category import CategoryRead, CategoryCreate

router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("")
def get_categories() -> list[CategoryRead]:
    storage = read_category()
    return storage.categories


@router.get("/{category_id}")
def get_category(category_id: Annotated[int, Path(ge=1)]) -> CategoryRead:
    storage = read_category()

    for category in storage.categories:
        if category.id != category_id:
            continue

        return category


@router.post("")
def create_category(new_category: CategoryCreate):
    pass


@router.put("/{category_id}")
def update_category(category_id):
    pass


@router.delete("/{category_id}")
def delete_category(category_id):
    pass
