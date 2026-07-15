from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models.todo import Todo
from app.models.user import User
from app.schemas.todo import Priority, SortField, SortOrder, TodoCreate, TodoOut, TodoUpdate

router = APIRouter(prefix="/api/todos", tags=["todos"])


@router.get("", response_model=list[TodoOut])
async def list_todos(
    search: str | None = None,
    completed: bool | None = None,
    priority: Priority | None = None,
    sort: SortField = "created_at",
    order: SortOrder = "desc",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TodoOut]:
    query = db.query(Todo).filter(Todo.user_id == current_user.id)
    if search:
        term = f"%{search}%"
        query = query.filter(Todo.title.ilike(term) | Todo.description.ilike(term))
    if completed is not None:
        query = query.filter(Todo.completed == completed)
    if priority is not None:
        query = query.filter(Todo.priority == priority)
    sort_column = getattr(Todo, sort)
    query = query.order_by(asc(sort_column) if order == "asc" else desc(sort_column))
    return [TodoOut.model_validate(todo) for todo in query.all()]


@router.post("", response_model=TodoOut, status_code=status.HTTP_201_CREATED)
async def create_todo(body: TodoCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> TodoOut:
    todo = Todo(user_id=current_user.id, **body.model_dump())
    db.add(todo)
    db.flush()
    return TodoOut.model_validate(todo)


@router.patch("/{todo_id}", response_model=TodoOut)
async def update_todo(todo_id: str, body: TodoUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> TodoOut:
    todo = db.get(Todo, todo_id)
    if todo is None or todo.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    updates = body.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No valid todo fields provided")
    for field, value in updates.items():
        setattr(todo, field, value)
    db.flush()
    return TodoOut.model_validate(todo)


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_todo(todo_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> None:
    todo = db.get(Todo, todo_id)
    if todo is None or todo.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    db.delete(todo)


@router.post("/{todo_id}/complete", response_model=TodoOut)
async def complete_todo(todo_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> TodoOut:
    todo = db.get(Todo, todo_id)
    if todo is None or todo.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    todo.completed = True
    db.flush()
    return TodoOut.model_validate(todo)


@router.post("/{todo_id}/incomplete", response_model=TodoOut)
async def incomplete_todo(todo_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)) -> TodoOut:
    todo = db.get(Todo, todo_id)
    if todo is None or todo.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    todo.completed = False
    db.flush()
    return TodoOut.model_validate(todo)
