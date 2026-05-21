from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class UserRegister(BaseModel):
    username: str
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


@router.post("/register")
async def register(user: UserRegister):
    # TODO: implement user registration with database
    return {"message": "User registered", "username": user.username}


@router.post("/login")
async def login(user: UserLogin):
    # TODO: implement authentication
    return {"token": "placeholder_token"}
