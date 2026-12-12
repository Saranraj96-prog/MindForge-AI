import os
from datetime import datetime, timedelta
from typing import Optional

from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, validator
from jose import JWTError, jwt
from passlib.context import CryptContext
from dotenv import load_dotenv

from db.user_model import (
    create_user,
    get_user_by_username,
    get_user_by_email,
    get_user_by_id,
    set_verified,
    update_last_login
)

load_dotenv()

router = APIRouter(prefix="/api/auth", tags=["auth"])

# --- Security Config ---
JWT_SECRET = os.getenv("JWT_SECRET", "mindforge-super-secret-jwt-key-2024")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "168"))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

# --- Avatar Color Pool ---
AVATAR_COLORS = [
    "#6366f1", "#8b5cf6", "#ec4899", "#06b6d4",
    "#10b981", "#f59e0b", "#ef4444", "#3b82f6"
]


# --- Pydantic Schemas ---
class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str
    full_name: Optional[str] = ""

    @validator("username")
    def username_valid(cls, v):
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Username must be at least 3 characters")
        if len(v) > 30:
            raise ValueError("Username must be at most 30 characters")
        if not v.replace("_", "").replace("-", "").isalnum():
            raise ValueError("Username can only contain letters, numbers, underscores, and hyphens")
        return v

    @validator("password")
    def password_valid(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class LoginRequest(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    is_verified: bool
    avatar_color: str
    created_at: Optional[str] = None
    last_login: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Helpers ---
def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(user_id: int, username: str) -> str:
    expire = datetime.utcnow() + timedelta(hours=JWT_EXPIRE_HOURS)
    data = {"sub": str(user_id), "username": username, "exp": expire}
    return jwt.encode(data, JWT_SECRET, algorithm=JWT_ALGORITHM)


def format_user_out(user: dict) -> UserOut:
    return UserOut(
        id=user["id"],
        username=user["username"],
        email=user["email"],
        full_name=user.get("full_name") or "",
        is_verified=bool(user.get("is_verified", 0)),
        avatar_color=user.get("avatar_color") or "#6366f1",
        created_at=str(user["created_at"]) if user.get("created_at") else None,
        last_login=str(user["last_login"]) if user.get("last_login") else None,
    )


async def get_current_user(token: str = Depends(oauth2_scheme)):
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = int(payload.get("sub"))
        user = get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


# --- Routes ---

@router.post("/register", response_model=TokenResponse)
async def register(req: RegisterRequest):
    """Register a new user account."""
    # Check username taken
    if get_user_by_username(req.username):
        raise HTTPException(status_code=409, detail="Username is already taken")

    # Check email taken
    if get_user_by_email(req.email):
        raise HTTPException(status_code=409, detail="Email address is already registered")

    # Pick avatar color based on username hash
    color_idx = sum(ord(c) for c in req.username) % len(AVATAR_COLORS)
    avatar_color = AVATAR_COLORS[color_idx]

    hashed_pw = hash_password(req.password)

    try:
        user = create_user(
            username=req.username,
            email=req.email,
            hashed_password=hashed_pw,
            full_name=req.full_name or "",
            avatar_color=avatar_color
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Registration failed: {str(e)}")

    token = create_access_token(user["id"], user["username"])

    return TokenResponse(access_token=token, user=format_user_out(user))


@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest):
    """Login with username and password."""
    user = get_user_by_username(req.username)
    if not user:
        # Try email login
        user = get_user_by_email(req.username)

    if not user or not verify_password(req.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    if not user.get("is_active", 1):
        raise HTTPException(status_code=403, detail="Account is deactivated")

    update_last_login(user["id"])
    token = create_access_token(user["id"], user["username"])

    return TokenResponse(access_token=token, user=format_user_out(user))


@router.get("/me", response_model=UserOut)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get the currently authenticated user."""
    return format_user_out(current_user)


@router.post("/verify")
async def verify_account(current_user: dict = Depends(get_current_user)):
    """Mark the current user as verified."""
    set_verified(current_user["id"])
    return {"message": "Account verified successfully", "is_verified": True}


@router.post("/logout")
async def logout():
    """Logout endpoint (client-side token removal)."""
    return {"message": "Logged out successfully"}
