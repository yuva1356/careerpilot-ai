import asyncio
import logging
import secrets
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from typing import Dict, Any
from bson import ObjectId
import httpx
from fastapi import HTTPException, status

from app.core.config import settings
from app.core.security import get_password_hash, verify_password, create_access_token
from app.db.mongodb import get_database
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

logger = logging.getLogger(__name__)


def _send_smtp_email_sync(to_email: str, subject: str, body: str) -> bool:
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        return False
    try:
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = settings.EMAILS_FROM_EMAIL or settings.SMTP_USER
        msg["To"] = to_email
        msg.set_content(body)
        if int(settings.SMTP_PORT) == 465:
            with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
        else:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.send_message(msg)
        return True
    except Exception as e:
        logger.error("SMTP failed to send email to %s: %s", to_email, e)
        return False


async def _send_brevo_email(to_email: str, subject: str, body: str) -> bool:
    if not settings.BREVO_API_KEY:
        return False
    sender_email = settings.EMAILS_FROM_EMAIL or settings.SMTP_USER
    if not sender_email or sender_email == "noreply@careerpilot.ai":
        logger.warning("BREVO_API_KEY is set but EMAILS_FROM_EMAIL is not configured to a verified sender.")
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                "https://api.brevo.com/v3/smtp/email",
                headers={
                    "api-key": settings.BREVO_API_KEY,
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                json={
                    "sender": {"name": settings.EMAILS_FROM_NAME, "email": sender_email},
                    "to": [{"email": to_email}],
                    "subject": subject,
                    "textContent": body,
                },
            )
        if 200 <= resp.status_code < 300:
            return True
        logger.error("Brevo API failed (%s) for %s: %s", resp.status_code, to_email, resp.text)
        return False
    except Exception as e:
        logger.error("Brevo API exception for %s: %s", to_email, e)
        return False


async def _send_resend_email(to_email: str, subject: str, body: str) -> bool:
    if not settings.RESEND_API_KEY:
        return False
    sender_email = settings.EMAILS_FROM_EMAIL or "onboarding@resend.dev"
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {settings.RESEND_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "from": f"{settings.EMAILS_FROM_NAME} <{sender_email}>",
                    "to": [to_email],
                    "subject": subject,
                    "text": body,
                },
            )
        if 200 <= resp.status_code < 300:
            return True
        logger.error("Resend API failed (%s) for %s: %s", resp.status_code, to_email, resp.text)
        return False
    except Exception as e:
        logger.error("Resend API exception for %s: %s", to_email, e)
        return False


class AuthService:
    def _user_doc_to_response(self, doc: Dict[str, Any]) -> UserResponse:
        return UserResponse(
            id=str(doc["_id"]),
            full_name=doc.get("full_name", "Student"),
            email=doc["email"],
            role=doc.get("role", "student"),
            is_verified=doc.get("is_verified", False),
            is_active=doc.get("is_active", True),
            streak_count=doc.get("streak_count", 1),
            created_at=doc.get("created_at"),
        )

    async def _dispatch_otp(self, email: str, otp: str, purpose: str) -> bool:
        subject = (
            "CareerPilot AI — Verify Your Email"
            if purpose == "email_verification"
            else "CareerPilot AI — Password Reset Code"
        )
        body = (
            f"Hello,\n\nYour CareerPilot AI verification code is: {otp}\n\n"
            f"This code expires in {settings.OTP_EXPIRE_MINUTES} minutes.\n\n"
            f"Best regards,\nCareerPilot AI Team"
        )
        if settings.BREVO_API_KEY and await _send_brevo_email(email, subject, body):
            return True
        if settings.RESEND_API_KEY and await _send_resend_email(email, subject, body):
            return True
        if settings.SMTP_USER and settings.SMTP_PASSWORD:
            if await asyncio.to_thread(_send_smtp_email_sync, email, subject, body):
                return True
        logger.warning("No email provider succeeded for %s (purpose=%s)", email, purpose)
        return False

    async def register(self, payload: UserCreate) -> Dict[str, Any]:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        email = payload.email.lower().strip()
        existing = await db.users.find_one({"email": email})
        if existing and existing.get("is_verified"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An account with this email already exists."
            )

        now = datetime.now(timezone.utc)
        hashed_pw = get_password_hash(payload.password)
        # Never allow arbitrary admin self-registration on public endpoint
        role = "student"

        if existing:
            user_id = existing["_id"]
            await db.users.update_one(
                {"_id": user_id},
                {
                    "$set": {
                        "full_name": payload.full_name.strip(),
                        "hashed_password": hashed_pw,
                        "role": role,
                        "updated_at": now,
                    }
                },
            )
        else:
            res = await db.users.insert_one({
                "full_name": payload.full_name.strip(),
                "email": email,
                "hashed_password": hashed_pw,
                "role": role,
                "is_verified": False,
                "is_active": True,
                "streak_count": 1,
                "created_at": now,
                "updated_at": now,
            })
            user_id = res.inserted_id

        otp = f"{secrets.randbelow(900000) + 100000}"
        expires_at = now + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
        await db.otps.delete_many({"email": email, "purpose": "email_verification"})
        await db.otps.insert_one({
            "email": email,
            "otp": otp,
            "purpose": "email_verification",
            "expires_at": expires_at,
            "created_at": now,
        })

        sent = await self._dispatch_otp(email, otp, "email_verification")
        if not sent and not settings.DEBUG:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Unable to send verification email right now. Please try again later.",
            )

        response: Dict[str, Any] = {
            "message": "Registration successful. Please verify the 6-digit OTP sent to your email.",
            "email": email,
        }
        if settings.DEBUG:
            response["dev_otp"] = otp
        return response

    async def verify_otp(self, payload: VerifyOtpRequest) -> TokenResponse:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        if payload.purpose != "email_verification":
            raise HTTPException(status_code=400, detail="Invalid verification purpose.")

        email = payload.email.lower().strip()
        otp_doc = await db.otps.find_one({
            "email": email,
            "otp": payload.otp.strip(),
            "purpose": payload.purpose,
        })
        if not otp_doc:
            raise HTTPException(status_code=400, detail="Invalid verification code.")

        expires_at = otp_doc.get("expires_at")
        if expires_at:
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at < datetime.now(timezone.utc):
                raise HTTPException(status_code=400, detail="Verification code has expired.")

        await db.otps.delete_many({"email": email, "purpose": payload.purpose})
        await db.users.update_one(
            {"email": email},
            {"$set": {"is_verified": True, "updated_at": datetime.now(timezone.utc)}}
        )

        user_doc = await db.users.find_one({"email": email})
        if not user_doc:
            raise HTTPException(status_code=404, detail="User not found.")

        user_resp = self._user_doc_to_response(user_doc)
        token = create_access_token(subject=user_resp.id, role=user_resp.role)
        return TokenResponse(access_token=token, user=user_resp)

    async def resend_otp(self, payload: ResendOtpRequest) -> Dict[str, Any]:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        email = payload.email.lower().strip()
        user_doc = await db.users.find_one({"email": email})
        if not user_doc:
            raise HTTPException(status_code=404, detail="No account found with this email.")

        now = datetime.now(timezone.utc)
        otp = f"{secrets.randbelow(900000) + 100000}"
        expires_at = now + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
        await db.otps.delete_many({"email": email, "purpose": payload.purpose})
        await db.otps.insert_one({
            "email": email,
            "otp": otp,
            "purpose": payload.purpose,
            "expires_at": expires_at,
            "created_at": now,
        })

        sent = await self._dispatch_otp(email, otp, payload.purpose)
        if not sent and not settings.DEBUG:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Unable to send verification email right now. Please try again later.",
            )
        res: Dict[str, Any] = {"message": "Verification code resent."}
        if settings.DEBUG:
            res["dev_otp"] = otp
        return res

    async def login(self, payload: UserLogin) -> TokenResponse:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        email = payload.email.lower().strip()
        user_doc = await db.users.find_one({"email": email})
        if not user_doc or not verify_password(payload.password, user_doc.get("hashed_password", "")):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password."
            )

        if not user_doc.get("is_active", True):
            raise HTTPException(status_code=403, detail="Account is deactivated.")

        if not user_doc.get("is_verified", False):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Please verify your email address before logging in."
            )

        user_resp = self._user_doc_to_response(user_doc)
        token = create_access_token(subject=user_resp.id, role=user_resp.role)
        return TokenResponse(access_token=token, user=user_resp)

    async def forgot_password(self, payload: ForgotPasswordRequest) -> Dict[str, Any]:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        email = payload.email.lower().strip()
        user_doc = await db.users.find_one({"email": email})
        res: Dict[str, Any] = {"message": "If this email is registered, a password reset code has been sent."}
        if not user_doc:
            return res

        now = datetime.now(timezone.utc)
        otp = f"{secrets.randbelow(900000) + 100000}"
        expires_at = now + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
        await db.otps.delete_many({"email": email, "purpose": "password_reset"})
        await db.otps.insert_one({
            "email": email,
            "otp": otp,
            "purpose": "password_reset",
            "expires_at": expires_at,
            "created_at": now,
        })

        await self._dispatch_otp(email, otp, "password_reset")
        if settings.DEBUG:
            res["dev_otp"] = otp
        return res

    async def reset_password(self, payload: ResetPasswordRequest) -> Dict[str, Any]:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        email = payload.email.lower().strip()
        otp_doc = await db.otps.find_one({
            "email": email,
            "otp": payload.otp.strip(),
            "purpose": "password_reset",
        })
        if not otp_doc:
            raise HTTPException(status_code=400, detail="Invalid or expired reset code.")

        expires_at = otp_doc.get("expires_at")
        if expires_at:
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(tzinfo=timezone.utc)
            if expires_at < datetime.now(timezone.utc):
                raise HTTPException(status_code=400, detail="Reset code has expired.")

        await db.otps.delete_many({"email": email, "purpose": "password_reset"})
        await db.users.update_one(
            {"email": email},
            {
                "$set": {
                    "hashed_password": get_password_hash(payload.new_password),
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )
        return {"message": "Password reset successfully."}

    async def change_password(self, user: UserResponse, payload: ChangePasswordRequest) -> Dict[str, Any]:
        db = get_database()
        if db is None:
            raise HTTPException(status_code=503, detail="Database unavailable")

        try:
            oid = ObjectId(user.id)
        except Exception:
            oid = user.id

        user_doc = await db.users.find_one({"_id": oid})
        if not user_doc or not verify_password(payload.current_password, user_doc.get("hashed_password", "")):
            raise HTTPException(status_code=400, detail="Current password is incorrect.")

        await db.users.update_one(
            {"_id": oid},
            {
                "$set": {
                    "hashed_password": get_password_hash(payload.new_password),
                    "updated_at": datetime.now(timezone.utc),
                }
            },
        )
        return {"message": "Password updated successfully."}


auth_service = AuthService()
