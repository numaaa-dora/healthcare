from typing import List, Optional
import smtplib
from email.message import EmailMessage
import secrets
import time
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.config import settings
from app.models.sales_rep import SalesRepresentative
from app.schemas.auth import (
    LoginRequest, 
    LoginResponse, 
    UserProfile,
    SendOtpRequest,
    SendOtpResponse,
    VerifyOtpRequest,
    VerifyOtpResponse
)

router = APIRouter(prefix="/auth", tags=["Authentication & Roles"])

# In-memory store for 2-step OTP codes:
# { email: { "otp": "123456", "expires_at": float, "attempts": int, "userName": str } }
OTP_STORE = {}

def send_gmail_otp(recipient_email: str, recipient_name: str, otp_code: str):
    """
    Attempts to send the 6-digit verification code via smtp.gmail.com.
    If GMAIL_APP_PASSWORD is placeholder or fails, logs to console for test mode.
    Returns (success: bool, delivery_method: str, error_detail: str).
    """
    gmail_user = settings.GMAIL_USER.strip()
    gmail_app_password = settings.GMAIL_APP_PASSWORD.strip()

    is_placeholder = (
        not gmail_app_password or 
        gmail_app_password == "your-16-char-app-password" or
        "your-" in gmail_app_password or
        gmail_user == "your-main-gmail@gmail.com"
    )

    if is_placeholder:
        print("\n" + "=" * 72)
        print(" [VitaQual AI] 2-STEP GMAIL VERIFICATION OTP GENERATED")
        print(f" Recipient   : {recipient_name or 'User'} <{recipient_email}>")
        print(f" 6-Digit OTP : {otp_code}")
        print(" Valid For   : 5 Minutes (300 seconds)")
        print(" Status      : DEV / TEST MODE (GMAIL_APP_PASSWORD placeholder active)")
        print(" Notice      : To send live emails, set GMAIL_USER & GMAIL_APP_PASSWORD in backend/.env")
        print("=" * 72 + "\n", flush=True)
        return False, "console_fallback", "GMAIL_APP_PASSWORD is placeholder. Code logged in terminal."

    try:
        msg = EmailMessage()
        msg['Subject'] = f"Your VitaQual AI 2-Step Verification Code: {otp_code}"
        msg['From'] = f"VitaQual AI Security <{gmail_user}>"
        msg['To'] = recipient_email

        # Plain text
        plain_text = f"""Hello {recipient_name or 'User'},

Your 6-digit 2-step verification code for VitaQual AI — Life Sciences CRM is:

{otp_code}

This code is valid for 5 minutes.
If you did not request this login code, please notify your compliance officer immediately.

Uniform Code for Pharmaceuticals Marketing Practices (UCPMP)
21 CFR Part 11 Electronic Records Security
VitaQual AI Platform
"""
        msg.set_content(plain_text)

        # HTML Email with sleek styling matching the VitaQual CRM
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>VitaQual AI Verification Code</title>
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
          <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <div style="background: linear-gradient(135deg, #059669 0%, #0d9488 100%); padding: 28px 24px; text-align: center; color: #ffffff;">
              <div style="display: inline-block; padding: 4px 12px; background: rgba(255,255,255,0.2); border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;">
                2-Step Verification
              </div>
              <h1 style="margin: 10px 0 0 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">VitaQual AI — Life Sciences CRM</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; opacity: 0.9;">Medical & Commercial Healthcare Portal</p>
            </div>
            
            <div style="padding: 32px 28px;">
              <p style="margin-top: 0; font-size: 14px; line-height: 1.6;">Hello <strong>{recipient_name or 'User'}</strong>,</p>
              <p style="font-size: 13px; color: #475569; line-height: 1.6;">
                A sign-in request was initiated for your VitaQual AI account. Please enter the following 6-digit one-time verification code to complete your login:
              </p>
              
              <div style="background: #ecfdf5; border: 2px dashed #10b981; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
                <div style="font-size: 11px; text-transform: uppercase; color: #047857; font-weight: 700; letter-spacing: 1px; margin-bottom: 6px;">Your 6-Digit Security Code</div>
                <div style="font-size: 38px; font-weight: 800; letter-spacing: 8px; color: #065f46; font-family: 'Courier New', Courier, monospace;">{otp_code}</div>
                <div style="font-size: 11px; color: #059669; font-weight: 600; margin-top: 8px;">⏱ Expires in 5 minutes (300 seconds)</div>
              </div>

              <p style="font-size: 12px; color: #64748b; line-height: 1.5; margin-bottom: 0;">
                <strong>Security Notice:</strong> Never share this code with anyone. VitaQual AI administrators will never ask for your 2FA verification code. If you did not initiate this login, your credentials may be compromised.
              </p>
            </div>

            <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 24px; font-size: 11px; color: #64748b; text-align: center; line-height: 1.5;">
              <strong>Uniform Code for Pharmaceuticals Marketing Practices (UCPMP)</strong><br>
              21 CFR Part 11 Electronic Signatures & Records Security Active
            </div>
          </div>
        </body>
        </html>
        """
        msg.add_alternative(html_content, subtype='html')

        with smtplib.SMTP("smtp.gmail.com", 587, timeout=12) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(gmail_user, gmail_app_password)
            server.send_message(msg)

        print(f"\n[VitaQual AI] Successfully dispatched 6-digit OTP email to {recipient_email} via smtp.gmail.com\n", flush=True)
        return True, "smtp", "Verification email sent successfully via Gmail SMTP."

    except Exception as e:
        print("\n" + "=" * 72)
        print(f" [VitaQual AI Warning] GMAIL SMTP SEND ATTEMPT FAILED: {e}")
        print(f" Fallback 6-Digit OTP: {otp_code} for {recipient_email}")
        print(" Notice: Set valid Gmail credentials in backend/.env for live delivery.")
        print("=" * 72 + "\n", flush=True)
        return False, "console_fallback", f"SMTP attempt failed ({str(e)}). Code logged in terminal."

DEMO_PROFILES = [
    {
        "id": 101,
        "name": "Dr. S. K. Mehta",
        "email": "manager@pharmalead.in",
        "role": "Sales Manager",
        "title": "Vice President — Commercial & Field Sales Operations",
        "territory": "National HQ (Pan-India)",
        "employee_code": "PL-MGR-001",
        "phone": "+91-98100-11001",
        "avatar": "SM",
        "permissions": [
            "view_all_territories",
            "approve_duplicate_merges",
            "reassign_representatives",
            "manage_quotas",
            "view_stalled_escalations",
            "export_executive_analytics"
        ]
    },
    {
        "id": 1,
        "name": "Rajesh Varma",
        "email": "rajesh.varma@pharmalead.in",
        "role": "Sales Rep",
        "title": "Senior Field Sales Specialist — Oncology & Biologics",
        "territory": "Bengaluru Urban",
        "employee_code": "REP-BLR-01",
        "phone": "+91-98450-12841",
        "avatar": "RV",
        "permissions": [
            "view_my_leads",
            "log_field_visits",
            "distribute_sample_batches",
            "generate_meeting_briefs",
            "advance_opportunity_stages",
            "ai_copilot_chat"
        ]
    },
    {
        "id": 2,
        "name": "Dr. Priya Nair",
        "email": "priya.nair@pharmalead.in",
        "role": "Sales Rep",
        "title": "Medical Science Liaison & Territory BD Executive",
        "territory": "Mumbai Metro",
        "employee_code": "REP-BOM-02",
        "phone": "+91-98201-94723",
        "avatar": "PN",
        "permissions": [
            "view_my_leads",
            "log_field_visits",
            "distribute_sample_batches",
            "generate_meeting_briefs",
            "advance_opportunity_stages",
            "ai_copilot_chat"
        ]
    },
    {
        "id": 301,
        "name": "Anjali Deshmukh",
        "email": "compliance@pharmalead.in",
        "role": "Compliance Officer",
        "title": "Director of Medical Governance & UCPMP Regulatory Affairs",
        "territory": "National Regulatory Registry",
        "employee_code": "PL-CMP-001",
        "phone": "+91-98200-44990",
        "avatar": "AD",
        "permissions": [
            "audit_ucpmp_compliance",
            "verify_hcp_consent",
            "gatekeep_promotional_content",
            "inspect_sample_distribution_ledger",
            "export_tamper_evident_audit_trail",
            "generate_compliance_certificate"
        ]
    }
]

@router.get("/profiles", response_model=List[UserProfile])
def list_profiles(db: Session = Depends(get_db)):
    """Returns available pre-configured demo user profiles for the Role-Based Login Portal."""
    return DEMO_PROFILES

@router.post("/login", response_model=LoginResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate with role profile or email."""
    # Find matching demo profile by email or role
    email_clean = payload.email.strip().lower()
    matched = None
    
    for p in DEMO_PROFILES:
        if p["email"].lower() == email_clean:
            matched = p
            break
        if payload.role and p["role"].lower() == payload.role.strip().lower():
            matched = p
            break

    if not matched:
        # Fallback to Sales Manager if not found
        matched = DEMO_PROFILES[0]

    return LoginResponse(
        token=f"jwt-token-{matched['employee_code'].lower()}-2026",
        user=UserProfile(**matched),
        message=f"Successfully authenticated as {matched['name']} ({matched['role']})"
    )

@router.post("/send-otp", response_model=SendOtpResponse)
def send_otp(payload: SendOtpRequest):
    """
    Generates a cryptographically random 6-digit numeric OTP,
    maps it to the email with a 5-minute expiry in memory,
    and sends it via Gmail SMTP (or logs to console if placeholder credentials).
    """
    email_clean = payload.email.strip().lower()
    if not email_clean or "@" not in email_clean:
        raise HTTPException(status_code=400, detail="Please enter a valid corporate or personal email address.")

    # Generate 6-digit numeric OTP
    otp_code = f"{secrets.randbelow(900000) + 100000}"
    expires_at = time.time() + 300  # 5 minutes

    # Store in memory
    OTP_STORE[email_clean] = {
        "otp": otp_code,
        "expires_at": expires_at,
        "attempts": 0,
        "userName": payload.userName or email_clean
    }

    # Dispatch email
    success, delivery_method, note = send_gmail_otp(email_clean, payload.userName, otp_code)

    dev_otp = otp_code if delivery_method == "console_fallback" else None

    return SendOtpResponse(
        success=True,
        message="A 6-digit verification code has been dispatched to your Gmail address." if delivery_method == "smtp" else "6-digit OTP generated. In test mode, code is logged to backend console.",
        email=email_clean,
        expires_in_seconds=300,
        delivery_method=delivery_method,
        dev_otp=dev_otp
    )

@router.post("/verify-otp", response_model=VerifyOtpResponse)
def verify_otp(payload: VerifyOtpRequest):
    """
    Verifies that the OTP matches and is not expired.
    Invalidates the OTP after 1 successful use or 3 failed attempts.
    """
    email_clean = payload.email.strip().lower()
    otp_clean = payload.otp.strip()

    record = OTP_STORE.get(email_clean)
    if not record:
        raise HTTPException(
            status_code=400,
            detail="No active verification code found for this email, or code has expired. Please request a new code."
        )

    # Check expiration (5 minutes)
    if time.time() > record["expires_at"]:
        OTP_STORE.pop(email_clean, None)
        raise HTTPException(
            status_code=400,
            detail="Verification code has expired (5-minute limit exceeded). Please request a fresh 6-digit code."
        )

    # Check failed attempts limit (max 3)
    if record["attempts"] >= 3:
        OTP_STORE.pop(email_clean, None)
        raise HTTPException(
            status_code=400,
            detail="Too many failed attempts (3/3 reached). For compliance security, this code has been revoked. Please request a new code."
        )

    # Validate code
    if record["otp"] != otp_clean:
        record["attempts"] += 1
        remaining = 3 - record["attempts"]
        if remaining <= 0:
            OTP_STORE.pop(email_clean, None)
            raise HTTPException(
                status_code=400,
                detail="Invalid code. 3 failed attempts reached. Code has been invalidated. Please request a new code."
            )
        raise HTTPException(
            status_code=400,
            detail=f"Invalid verification code. {remaining} attempt(s) remaining."
        )

    # Successfully verified! Invalidate immediately after 1 successful use
    OTP_STORE.pop(email_clean, None)
    return VerifyOtpResponse(
        verified=True,
        message="2-Step verification successful.",
        email=email_clean
    )
