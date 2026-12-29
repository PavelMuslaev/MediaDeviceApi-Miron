from fastapi import APIRouter


router = APIRouter(prefix="/reviews", tags=["reviews"])


@router.get("")
def get_reviews():
    pass


@router.get("/{review_id}")
def get_review(review_id: int):
    pass


@router.post("")
def create_review():
    pass


@router.put("/{review_id}")
def update_review(review_id: int):
    pass


@router.delete("/{review_id}")
def delete_review(review_id: int):
    pass
