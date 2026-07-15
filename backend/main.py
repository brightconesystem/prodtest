from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, todos

# API CONTRACT
# POST /api/auth/register
#   request:  {"email": string, "password": string}
#   response: {"id": string, "email": string}
#   errors:   409 duplicate email
# POST /api/auth/login
#   request:  {"email": string, "password": string}
#   response: {"access_token": string, "token_type": "bearer"}
#   errors:   401 invalid credentials
# GET    /api/todos
#   headers:  Authorization: Bearer <token>
#   query:    search, completed, priority, sort, order
#   response: [{"id", "title", "description", "completed", "priority", "created_at", "updated_at"}]
# POST   /api/todos
#   request:  {"title": string, "description": string|null, "completed": bool, "priority": "low|medium|high"}
#   response: {"id", "title", "description", "completed", "priority", "created_at", "updated_at"}
# PATCH  /api/todos/{todo_id}
#   request:  any subset of {"title", "description", "completed", "priority"}
#   response: {"id", "title", "description", "completed", "priority", "created_at", "updated_at"}
# DELETE /api/todos/{todo_id}
#   response: 204 No Content
# POST   /api/todos/{todo_id}/complete
#   response: {"id", "title", "description", "completed", "priority", "created_at", "updated_at"}
# POST   /api/todos/{todo_id}/incomplete
#   response: {"id", "title", "description", "completed", "priority", "created_at", "updated_at"}


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth.router)
app.include_router(todos.router)
