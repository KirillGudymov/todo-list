from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from typing import Annotated, List
from pydantic import BaseModel, ConfigDict, StringConstraints
from app.api.deps import get_current_user, get_db
from app.models.category import Category
from app.models.task import Task
from app.models.user import User

router = APIRouter()

class CategoryCreate(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]

class CategoryResponse(BaseModel):
    id: int
    name: str
    user_id: int

    model_config = ConfigDict(from_attributes=True)

@router.post("/", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(category: CategoryCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user_id = current_user.id
    matching_name = db.query(Category.id).filter(
        Category.user_id == user_id, Category.name == category.name
    )
    if matching_name.first() is not None:
        raise HTTPException(status_code=409, detail="Category name already exists")

    new_category = Category(name=category.name, user_id=user_id)
    db.add(new_category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        if matching_name.first() is not None:
            raise HTTPException(status_code=409, detail="Category name already exists")
        raise
    db.refresh(new_category)
    return new_category

@router.get("/", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    categories = db.query(Category).filter(Category.user_id == current_user.id).all()
    return categories


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    owned_category = db.query(Category).filter(
        Category.id == category_id, Category.user_id == current_user.id
    )
    if owned_category.with_for_update().first() is None:
        raise HTTPException(status_code=404, detail="Category not found")

    db.query(Task).filter(Task.category_id == category_id).update(
        {Task.category_id: None}, synchronize_session=False
    )
    owned_category.delete(synchronize_session=False)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
