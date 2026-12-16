from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from app.api.deps import get_current_user, get_db
from app.models.category import Category
from app.models.task import Task
from app.models.user import User

router = APIRouter()

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category_id: Optional[int] = None
    due_date: Optional[datetime] = None

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[bool] = None
    category_id: Optional[int] = None
    due_date: Optional[datetime] = None

class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    status: bool
    due_date: Optional[datetime] = None
    category_id: Optional[int] = None
    user_id: int

    model_config = ConfigDict(from_attributes=True)

def check_category_owner(db: Session, category_id: int, user_id: int) -> None:
    category = db.query(Category.id).filter(
        Category.id == category_id, Category.user_id == user_id
    ).with_for_update().first()
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(task: TaskCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if task.category_id is not None:
        check_category_owner(db, task.category_id, current_user.id)
    new_task = Task(
        title=task.title,
        description=task.description,
        category_id=task.category_id,
        due_date=task.due_date,
        user_id=current_user.id
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task

@router.get("/", response_model=List[TaskResponse])
def get_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    status: Optional[bool] = None,
    category_id: Optional[List[int]] = Query(default=None),
    due_date_from: Optional[datetime] = None,
    due_date_to: Optional[datetime] = None,
    sort_by: Optional[str] = "created_at",
    order: Optional[str] = "desc",
):
    query = db.query(Task).filter(Task.user_id == current_user.id)

    if status is not None:
        query = query.filter(Task.status == status)

    if category_id:
        query = query.filter(Task.category_id.in_(category_id))

    if due_date_from is not None:
        query = query.filter(Task.due_date >= due_date_from)
    if due_date_to is not None:
        query = query.filter(Task.due_date <= due_date_to)

    allowed_sort_fields = {
        "created_at": Task.created_at,
        "due_date": Task.due_date,
        "title": Task.title,
        "status": Task.status,
    }
    sort_column = allowed_sort_fields.get(sort_by, Task.created_at)

    if order.lower() == "asc":
        query = query.order_by(sort_column.asc())
    else:
        query = query.order_by(sort_column.desc())

    return query.all()

@router.put("/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, task_update: TaskUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    if task_update.category_id is not None:
        check_category_owner(db, task_update.category_id, current_user.id)

    if task_update.title is not None:
        task.title = task_update.title
    if "description" in task_update.model_fields_set:
        task.description = task_update.description
    if task_update.status is not None:
        task.status = task_update.status
    if "category_id" in task_update.model_fields_set:
        task.category_id = task_update.category_id
    if "due_date" in task_update.model_fields_set:
        task.due_date = task_update.due_date

    db.commit()
    db.refresh(task)
    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    task = db.query(Task).filter(Task.id == task_id, Task.user_id == current_user.id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    db.delete(task)
    db.commit()
    return None
