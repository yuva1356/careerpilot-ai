from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.schemas.auth import (
    UserCreate,
    UserLogin,
    VerifyOtpRequest,
    ResendOtpRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    UserResponse,
    TokenResponse,
)
from app.services.auth_service import auth_service

router = APIRouter()


@router.post("/register")
async def register(payload: UserCreate):
    return await auth_service.register(payload)


@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp(payload: VerifyOtpRequest):
    return await auth_service.verify_otp(payload)


@router.post("/resend-otp")
async def resend_otp(payload: ResendOtpRequest):
    return await auth_service.resend_otp(payload)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    return await auth_service.login(payload)


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest):
    return await auth_service.forgot_password(payload)


@router.post("/reset-password")
async def reset_password(payload: ResetPasswordRequest):
    return await auth_service.reset_password(payload)


@router.post("/change-password")
async def change_password(
    payload: ChangePasswordRequest,
    current_user: UserResponse = Depends(get_current_user),
):
    return await auth_service.change_password(current_user, payload)


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: UserResponse = Depends(get_current_user)):
    return current_user
