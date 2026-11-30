import os
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.permissions import (
    require_lab_admin,
    require_lab_staff,
    require_permission,
    verify_tenant_access,
    AVAILABLE_MODULES,
    DEFAULT_ROLE_PERMISSIONS,
)
from app.core.security import get_password_hash
from app.models.laboratory import Laboratory, LaboratorySettings
from app.models.user import User, UserRole
from app.models.report import Report, ReportStatus
from app.schemas.common import APIResponse, paginate_meta
from app.schemas.laboratory import (
    LaboratoryResponse,
    LaboratoryUpdate,
    LaboratorySettingsResponse,
    LaboratorySettingsUpdate,
    LaboratorySubscriptionResponse,
)
from app.schemas.user import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserStatusUpdate,
    UserPermissionsUpdate,
)
from app.schemas.dashboard import LabDashboardResponse
from app.services.audit_service import AuditService
from app.services.dashboard_service import DashboardService
from app.services.storage_service import storage_service

router = APIRouter(prefix="/lab", tags=["Laboratory Management & Settings"])


@router.get("/profile", response_model=APIResponse[LaboratoryResponse])
async def get_lab_profile(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_staff),
):
    """Retrieve profile and branding details of the active laboratory."""
    if not current_user.lab_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current account is not associated with any laboratory.",
        )

    res = await db.execute(
        select(Laboratory).where(Laboratory.id == current_user.lab_id, Laboratory.deleted_at.is_(None))
    )
    lab = res.scalar_one_or_none()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Laboratory not found.")

    return APIResponse(
        success=True,
        message="Laboratory profile retrieved successfully.",
        data=LaboratoryResponse.model_validate(lab),
    )


@router.put("/profile", response_model=APIResponse[LaboratoryResponse])
async def update_lab_profile(
    payload: LaboratoryUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """Update active laboratory details (contact, address, branding)."""
    if not current_user.lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    res = await db.execute(
        select(Laboratory).where(Laboratory.id == current_user.lab_id, Laboratory.deleted_at.is_(None))
    )
    lab = res.scalar_one_or_none()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Laboratory not found.")

    # Lab Admin cannot change their own subscription plan or active status through this endpoint
    update_data = payload.model_dump(exclude_unset=True)
    update_data.pop("subscription_plan", None)
    update_data.pop("is_active", None)

    for field, val in update_data.items():
        setattr(lab, field, val)

    await db.commit()
    await db.refresh(lab)

    return APIResponse(
        success=True,
        message="Laboratory profile updated successfully.",
        data=LaboratoryResponse.model_validate(lab),
    )


@router.get("/subscription", response_model=APIResponse[LaboratorySubscriptionResponse])
async def get_lab_subscription_status(
    lab_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_staff),
):
    """Retrieve laboratory subscription details, remaining duration, and resource quota consumption."""
    target_lab_id = current_user.lab_id
    user_role_str = getattr(current_user.role, "value", str(current_user.role))
    if user_role_str == "SUPER_ADMIN":
        if lab_id:
            target_lab_id = lab_id
        elif not target_lab_id:
            first_lab = await db.execute(
                select(Laboratory).where(Laboratory.deleted_at.is_(None)).order_by(Laboratory.created_at)
            )
            target_lab = first_lab.scalar_one_or_none()
            if target_lab:
                target_lab_id = str(target_lab.id)

    if not target_lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory assigned.")

    lab_res = await db.execute(
        select(Laboratory).where(Laboratory.id == target_lab_id, Laboratory.deleted_at.is_(None))
    )
    lab = lab_res.scalar_one_or_none()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Laboratory not found.")

    # Staff count
    staff_res = await db.execute(
        select(func.count(User.id)).where(User.lab_id == target_lab_id, User.deleted_at.is_(None))
    )
    used_users = staff_res.scalar() or 0

    # Finalized PDF Reports count
    reports_res = await db.execute(
        select(func.count(Report.id)).where(
            Report.lab_id == target_lab_id,
            Report.status == ReportStatus.FINAL,
            Report.deleted_at.is_(None),
        )
    )
    used_reports = reports_res.scalar() or 0

    max_users = lab.max_users if lab.max_users is not None else 4
    max_reports = lab.max_reports if lab.max_reports is not None else 500

    # Subscription expiration calculations
    remaining_days = None
    is_expired = False
    is_expiring_soon = False
    if lab.subscription_expires_at:
        now = datetime.now(timezone.utc)
        exp = lab.subscription_expires_at if lab.subscription_expires_at.tzinfo else lab.subscription_expires_at.replace(tzinfo=timezone.utc)
        delta_sec = (exp - now).total_seconds()
        remaining_days = max(0, int(delta_sec // 86400))
        is_expired = delta_sec < 0
        is_expiring_soon = not is_expired and remaining_days <= 30

    reports_near_limit = used_reports >= int(max_reports * 0.85)
    is_reports_limit_reached = used_reports >= max_reports

    data = LaboratorySubscriptionResponse(
        lab_id=str(lab.id),
        lab_name=lab.name,
        lab_code=lab.code,
        subscription_plan=lab.subscription_plan or "STANDARD",
        subscription_expires_at=lab.subscription_expires_at,
        remaining_days=remaining_days,
        is_expired=is_expired,
        is_expiring_soon=is_expiring_soon,
        max_users=max_users,
        used_users=used_users,
        max_reports=max_reports,
        used_reports=used_reports,
        reports_near_limit=reports_near_limit,
        is_reports_limit_reached=is_reports_limit_reached,
    )

    return APIResponse(
        success=True,
        message="Subscription & quota consumption retrieved successfully.",
        data=data,
    )


@router.get("/settings", response_model=APIResponse[LaboratorySettingsResponse])
async def get_lab_settings(
    lab_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_staff),
):
    """Retrieve laboratory configuration, report headers, signatories, and disclaimers."""
    target_lab_id = current_user.lab_id
    if getattr(current_user.role, "value", str(current_user.role)) == "SUPER_ADMIN":
        if lab_id:
            target_lab_id = lab_id
        elif not target_lab_id:
            first_lab = await db.execute(
                select(Laboratory).where(Laboratory.deleted_at.is_(None)).order_by(Laboratory.created_at)
            )
            fl = first_lab.scalars().first()
            if fl:
                target_lab_id = str(fl.id)

    if not target_lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    res = await db.execute(
        select(LaboratorySettings).where(LaboratorySettings.lab_id == target_lab_id)
    )
    settings = res.scalar_one_or_none()
    if not settings:
        # Create default settings if not yet existing
        settings = LaboratorySettings(lab_id=target_lab_id)
        db.add(settings)
        await db.commit()
        await db.refresh(settings)

    return APIResponse(
        success=True,
        message="Laboratory settings retrieved.",
        data=LaboratorySettingsResponse.model_validate(settings),
    )


@router.put("/settings", response_model=APIResponse[LaboratorySettingsResponse])
async def update_lab_settings(
    payload: LaboratorySettingsUpdate,
    lab_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """Configure report templates, signatory credentials, tax rates, and disclaimers."""
    target_lab_id = current_user.lab_id
    if getattr(current_user.role, "value", str(current_user.role)) == "SUPER_ADMIN":
        if lab_id:
            target_lab_id = lab_id
        elif not target_lab_id:
            first_lab = await db.execute(
                select(Laboratory).where(Laboratory.deleted_at.is_(None)).order_by(Laboratory.created_at)
            )
            fl = first_lab.scalars().first()
            if fl:
                target_lab_id = str(fl.id)

    if not target_lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    res = await db.execute(
        select(LaboratorySettings).where(LaboratorySettings.lab_id == target_lab_id)
    )
    settings = res.scalar_one_or_none()
    if not settings:
        settings = LaboratorySettings(lab_id=target_lab_id)
        db.add(settings)

    update_data = payload.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(settings, field, val)

    await db.commit()
    await db.refresh(settings)

    return APIResponse(
        success=True,
        message="Laboratory settings updated successfully.",
        data=LaboratorySettingsResponse.model_validate(settings),
    )


@router.post("/signature", response_model=APIResponse[LaboratorySettingsResponse])
async def upload_lab_default_signature(
    file: UploadFile = File(...),
    current_user: User = Depends(require_lab_admin),
    db: AsyncSession = Depends(get_db),
):
    """Upload laboratory certified signatory signature image."""
    if not current_user.lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    contents = await file.read()
    if len(contents) > 3 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Signature image must be under 3 MB.")

    res = await db.execute(select(LaboratorySettings).where(LaboratorySettings.lab_id == current_user.lab_id))
    settings = res.scalar_one_or_none()
    if not settings:
        settings = LaboratorySettings(lab_id=current_user.lab_id)
        db.add(settings)

    ext = os.path.splitext(file.filename or "")[1].lower() or ".png"
    if ext not in [".png", ".jpg", ".jpeg", ".webp"]:
        ext = ".png"

    rel_path = f"signatures/labs/{current_user.lab_id}/default_signatory{ext}"
    stored_path = await storage_service.save_file_bytes(
        file_bytes=contents,
        rel_path=rel_path,
        content_type=file.content_type or "image/png",
    )
    settings.default_signatory_signature_url = stored_path
    await db.commit()
    await db.refresh(settings)

    return APIResponse(
        success=True,
        message="Laboratory certified signatory signature uploaded successfully.",
        data=LaboratorySettingsResponse.model_validate(settings),
    )


@router.delete("/signature", response_model=APIResponse[LaboratorySettingsResponse])
async def delete_lab_default_signature(
    current_user: User = Depends(require_lab_admin),
    db: AsyncSession = Depends(get_db),
):
    """Remove laboratory custom signature and revert back to system default signature."""
    if not current_user.lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    res = await db.execute(select(LaboratorySettings).where(LaboratorySettings.lab_id == current_user.lab_id))
    settings = res.scalar_one_or_none()
    if settings and settings.default_signatory_signature_url:
        try:
            await storage_service.delete_file(settings.default_signatory_signature_url)
        except Exception:
            pass
        settings.default_signatory_signature_url = None
        await db.commit()
        await db.refresh(settings)

    return APIResponse(
        success=True,
        message="Laboratory signatory signature reset to default.",
        data=LaboratorySettingsResponse.model_validate(settings) if settings else LaboratorySettingsResponse(id="", lab_id=current_user.lab_id),
    )


@router.post("/letterhead", response_model=APIResponse[LaboratorySettingsResponse])
async def upload_lab_letterhead(
    lab_id: Optional[str] = Query(None),
    file: UploadFile = File(...),
    current_user: User = Depends(require_lab_admin),
    db: AsyncSession = Depends(get_db),
):
    """Upload laboratory letterhead background image."""
    target_lab_id = lab_id if (getattr(current_user.role, "value", str(current_user.role)) == "SUPER_ADMIN" and lab_id) else current_user.lab_id
    if not target_lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Letterhead image must be under 10 MB.")

    res = await db.execute(select(LaboratorySettings).where(LaboratorySettings.lab_id == target_lab_id))
    settings = res.scalar_one_or_none()
    if not settings:
        settings = LaboratorySettings(lab_id=target_lab_id)
        db.add(settings)

    ext = os.path.splitext(file.filename or "")[1].lower()
    if contents.startswith(b"%PDF") or ext == ".pdf":
        ext = ".pdf"
        default_content_type = "application/pdf"
    elif ext in [".jpg", ".jpeg"]:
        ext = ".jpg"
        default_content_type = "image/jpeg"
    elif ext == ".webp":
        ext = ".webp"
        default_content_type = "image/webp"
    else:
        ext = ".png"
        default_content_type = "image/png"

    rel_path = f"letterheads/labs/{target_lab_id}/letterhead{ext}"
    stored_path = await storage_service.save_file_bytes(
        file_bytes=contents,
        rel_path=rel_path,
        content_type=file.content_type or default_content_type,
    )
    settings.letterhead_image_url = stored_path
    settings.use_letterhead_background = True
    await db.commit()
    await db.refresh(settings)

    return APIResponse(
        success=True,
        message="Laboratory letterhead uploaded successfully.",
        data=LaboratorySettingsResponse.model_validate(settings),
    )


@router.delete("/letterhead", response_model=APIResponse[LaboratorySettingsResponse])
async def delete_lab_letterhead(
    lab_id: Optional[str] = Query(None),
    current_user: User = Depends(require_lab_admin),
    db: AsyncSession = Depends(get_db),
):
    """Remove laboratory custom letterhead image."""
    target_lab_id = lab_id if (getattr(current_user.role, "value", str(current_user.role)) == "SUPER_ADMIN" and lab_id) else current_user.lab_id
    if not target_lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    res = await db.execute(select(LaboratorySettings).where(LaboratorySettings.lab_id == target_lab_id))
    settings = res.scalar_one_or_none()
    if settings and settings.letterhead_image_url:
        try:
            await storage_service.delete_file(settings.letterhead_image_url)
        except Exception:
            pass
        settings.letterhead_image_url = None
        await db.commit()
        await db.refresh(settings)

    return APIResponse(
        success=True,
        message="Laboratory letterhead removed.",
        data=LaboratorySettingsResponse.model_validate(settings) if settings else None,
    )


@router.post("/logo", response_model=APIResponse[LaboratoryResponse])
async def upload_lab_logo(
    file: UploadFile = File(...),
    current_user: User = Depends(require_lab_admin),
    db: AsyncSession = Depends(get_db),
):
    """Upload laboratory logo image."""
    if not current_user.lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")
    lab_res = await db.execute(select(Laboratory).where(Laboratory.id == current_user.lab_id))
    lab = lab_res.scalar_one_or_none()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Laboratory not found.")

    contents = await file.read()
    if len(contents) > 5 * 1024 * 1024:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Logo image must be under 5 MB.")

    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in [".png", ".jpg", ".jpeg", ".webp", ".svg"]:
        ext = ".png"

    rel_path = f"logos/labs/{current_user.lab_id}/logo{ext}"
    stored_path = await storage_service.save_file_bytes(
        file_bytes=contents,
        rel_path=rel_path,
        content_type=file.content_type or "image/png",
    )
    lab.logo_url = stored_path
    await db.commit()
    await db.refresh(lab)

    return APIResponse(
        success=True,
        message="Laboratory logo uploaded successfully.",
        data=LaboratoryResponse.model_validate(lab),
    )


@router.delete("/logo", response_model=APIResponse[LaboratoryResponse])
async def delete_lab_logo(
    current_user: User = Depends(require_lab_admin),
    db: AsyncSession = Depends(get_db),
):
    """Remove laboratory logo image."""
    if not current_user.lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")
    lab_res = await db.execute(select(Laboratory).where(Laboratory.id == current_user.lab_id))
    lab = lab_res.scalar_one_or_none()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Laboratory not found.")

    if lab.logo_url:
        try:
            await storage_service.delete_file(lab.logo_url)
        except Exception:
            pass
        lab.logo_url = None
        await db.commit()
        await db.refresh(lab)

    return APIResponse(
        success=True,
        message="Laboratory logo removed successfully.",
        data=LaboratoryResponse.model_validate(lab),
    )



@router.get("/users", response_model=APIResponse[List[UserResponse]])
async def list_lab_staff(
    page: int = Query(1, ge=1, description="Page number"),
    limit: Optional[int] = Query(20, ge=1, le=500, description="Items per page"),
    all: bool = Query(False, description="Fetch all without pagination"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """List all staff users belonging strictly to the current authenticated laboratory."""
    if not current_user.lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    count_query = select(func.count(User.id)).where(User.lab_id == current_user.lab_id, User.deleted_at.is_(None))
    total_res = await db.execute(count_query)
    total = total_res.scalar() or 0

    query = select(User).where(User.lab_id == current_user.lab_id, User.deleted_at.is_(None)).order_by(User.created_at.desc())
    if not all and limit:
        query = query.offset((page - 1) * limit).limit(limit)

    res = await db.execute(query)
    staff = res.scalars().all()

    effective_limit = limit if (not all and limit) else (total or 20)
    meta = paginate_meta(page=page, limit=effective_limit, total=total)

    return APIResponse(
        success=True,
        message=f"Retrieved {len(staff)} staff members.",
        data=[UserResponse.model_validate(u) for u in staff],
        meta=meta,
    )


@router.post("/users", response_model=APIResponse[UserResponse], status_code=status.HTTP_201_CREATED)
async def create_lab_staff(
    request: Request,
    payload: UserCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """Provision a new staff user (Pathologist, Radiologist, Assistant, Receptionist) within this lab."""
    if not current_user.lab_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No active laboratory.")

    # Lab Admin cannot create Super Admin accounts
    if payload.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Laboratory administrators cannot provision Super Admin platform roles.",
        )

    # Verify Laboratory exists and check subscription & user quotas
    lab_res = await db.execute(
        select(Laboratory).where(Laboratory.id == current_user.lab_id, Laboratory.deleted_at.is_(None))
    )
    lab = lab_res.scalar_one_or_none()
    if not lab:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Laboratory not found.")

    if not lab.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Laboratory account is deactivated. Please contact support.",
        )

    # Check subscription expiration
    if lab.subscription_expires_at:
        now = datetime.now(timezone.utc)
        exp = lab.subscription_expires_at if lab.subscription_expires_at.tzinfo else lab.subscription_expires_at.replace(tzinfo=timezone.utc)
        if exp < now:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Your laboratory subscription expired on {exp.strftime('%d-%b-%Y')}. Please contact support to renew your subscription.",
            )

    # Check staff user limit
    user_count_res = await db.execute(
        select(func.count(User.id)).where(User.lab_id == current_user.lab_id, User.deleted_at.is_(None))
    )
    user_count = user_count_res.scalar() or 0
    max_users = lab.max_users if lab.max_users is not None else 4
    if user_count >= max_users:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"User limit reached. Your laboratory plan allows a maximum of {max_users} users ({user_count} active). Please contact support to add new users.",
        )

    # Check email uniqueness
    existing_user = await db.execute(
        select(User).where(User.email == payload.email, User.deleted_at.is_(None))
    )
    if existing_user.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"User with email '{payload.email}' already exists.",
        )

    # Force tenancy scoping to caller's laboratory
    role_key = payload.role.value if hasattr(payload.role, "value") else str(payload.role)
    user_perms = payload.permissions if payload.permissions is not None else DEFAULT_ROLE_PERMISSIONS.get(role_key, None)

    new_user = User(
        lab_id=current_user.lab_id,
        email=payload.email,
        hashed_password=get_password_hash(payload.password),
        first_name=payload.first_name,
        last_name=payload.last_name,
        phone=payload.phone,
        role=payload.role,
        permissions=user_perms,
        medical_license_number=payload.medical_license_number,
        qualifications=payload.qualifications,
        is_active=True,
        is_verified=True,
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    # Audit logging
    await AuditService.log_event(
        db=db,
        action="CREATE_STAFF_USER",
        entity_name="users",
        entity_id=new_user.id,
        lab_id=current_user.lab_id,
        user_id=current_user.id,
        user_email=current_user.email,
        user_role=current_user.role.value if hasattr(current_user.role, "value") else str(current_user.role),
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
        after_state={"user_id": new_user.id, "email": new_user.email, "role": str(new_user.role)},
    )

    return APIResponse(
        success=True,
        message=f"Staff member '{new_user.full_name}' provisioned successfully.",
        data=UserResponse.model_validate(new_user),
    )


@router.get("/users/{user_id}", response_model=APIResponse[UserResponse])
async def get_lab_staff_member(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """Retrieve details of a specific staff user within the current laboratory."""
    res = await db.execute(
        select(User).where(User.id == user_id, User.deleted_at.is_(None))
    )
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Staff user not found.")

    verify_tenant_access(current_user, user.lab_id)

    return APIResponse(
        success=True,
        message="Staff member retrieved.",
        data=UserResponse.model_validate(user),
    )


@router.put("/users/{user_id}", response_model=APIResponse[UserResponse])
async def update_lab_staff_member(
    user_id: str,
    payload: UserUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """Update profile and permissions for a staff member within the current laboratory."""
    res = await db.execute(
        select(User).where(User.id == user_id, User.deleted_at.is_(None))
    )
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Staff user not found.")

    verify_tenant_access(current_user, user.lab_id)

    # Disallow escalating to SUPER_ADMIN
    if payload.role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot assign Super Admin platform role.",
        )

    update_data = payload.model_dump(exclude_unset=True)

    # Handle email update with collision check
    if "email" in update_data and update_data["email"]:
        new_email = str(update_data["email"]).lower().strip()
        if new_email != user.email.lower():
            existing_email = await db.execute(
                select(User).where(User.email == new_email, User.id != user_id, User.deleted_at.is_(None))
            )
            if existing_email.scalar_one_or_none():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Email address '{new_email}' is already registered to another user.",
                )
            user.email = new_email
        del update_data["email"]

    # Handle password update
    if "password" in update_data:
        pwd = update_data.pop("password")
        if pwd and len(str(pwd).strip()) >= 8:
            user.hashed_password = get_password_hash(str(pwd).strip())

    for field, val in update_data.items():
        setattr(user, field, val)

    await db.commit()
    await db.refresh(user)

    return APIResponse(
        success=True,
        message=f"Staff user '{user.full_name}' updated successfully.",
        data=UserResponse.model_validate(user),
    )


@router.patch("/users/{user_id}/status", response_model=APIResponse[UserResponse])
async def update_lab_staff_status(
    user_id: str,
    payload: UserStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """Activate or deactivate a staff member's workstation access."""
    if str(user_id) == str(current_user.id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot deactivate your own administrative account.",
        )

    res = await db.execute(
        select(User).where(User.id == user_id, User.deleted_at.is_(None))
    )
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Staff user not found.")

    verify_tenant_access(current_user, user.lab_id)

    user.is_active = payload.is_active
    await db.commit()
    await db.refresh(user)

    action_str = "activated" if payload.is_active else "deactivated"
    return APIResponse(
        success=True,
        message=f"Staff user '{user.full_name}' has been {action_str}.",
        data=UserResponse.model_validate(user),
    )


@router.get("/permissions/modules")
async def get_permission_modules(
    current_user: User = Depends(require_lab_staff),
):
    """List available system functional modules and role defaults for access assignment."""
    return APIResponse(
        success=True,
        message="Available permission modules retrieved.",
        data={
            "modules": AVAILABLE_MODULES,
            "role_defaults": DEFAULT_ROLE_PERMISSIONS,
        },
    )


@router.put("/users/{user_id}/permissions", response_model=APIResponse[UserResponse])
async def update_lab_staff_permissions(
    user_id: str,
    payload: UserPermissionsUpdate,
    request: Request,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_lab_admin),
):
    """Assign or modify functional module access for a staff member."""
    res = await db.execute(
        select(User).where(User.id == user_id, User.deleted_at.is_(None))
    )
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Staff user not found.")

    verify_tenant_access(current_user, user.lab_id)

    # Disallow lab admins from locking themselves out of all access
    if str(user.id) == str(current_user.id) and not payload.permissions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot revoke all permissions from the current administrative user.",
        )

    user.permissions = payload.permissions
    await db.commit()
    await db.refresh(user)

    await AuditService.log_event(
        db=db,
        action="UPDATE_STAFF_PERMISSIONS",
        entity_name="users",
        entity_id=user.id,
        lab_id=current_user.lab_id,
        user_id=current_user.id,
        user_email=current_user.email,
        user_role=current_user.role.value if hasattr(current_user.role, "value") else str(current_user.role),
        ip_address=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
        after_state={"user_id": user.id, "permissions": user.permissions},
    )

    return APIResponse(
        success=True,
        message=f"Access permissions updated successfully for {user.full_name}.",
        data=UserResponse.model_validate(user),
    )


@router.get("/dashboard", response_model=APIResponse[LabDashboardResponse])
async def get_lab_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_permission("dashboard")),
):
    """Retrieve operational KPIs, sample throughput, pending reports, and daily financial metrics for the active laboratory."""
    if not current_user.lab_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current account is not associated with any active laboratory.",
        )

    data = await DashboardService.get_lab_dashboard_data(db, current_user.lab_id)
    return APIResponse(
        success=True,
        message="Laboratory operational dashboard metrics retrieved.",
        data=data,
    )
