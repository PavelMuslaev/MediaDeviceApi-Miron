from fastapi import APIRouter


router = APIRouter(prefix="/categories", tags=["categories"])


@router.get("")
def get_categories():
    pass


@router.get("/{category_id}")
def get_category(category_id: int):
    pass


@router.post("")
def create_category():
    pass


@router.put("/{category_id}")
def update_category(category_id):
    pass


@router.delete("/{category_id}")
def delete_category(category_id):
    pass
