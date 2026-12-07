from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models.endpoint import Endpoint
from app.models.user import User

from app.schemas.endpoint import (
    EndpointCreate,
    EndpointUpdate,
    EndpointResponse
)

from app.routes.auth import get_current_user


router = APIRouter(
    prefix="/api/endpoints",
    tags=["Endpoint Management"]
)


# 1. REGISTER NEW ENDPOINT

@router.post(
    "/",
    response_model=EndpointResponse,
    status_code=status.HTTP_201_CREATED
)
def create_endpoint(
    endpoint_data: EndpointCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    new_endpoint = Endpoint(
        name=endpoint_data.name,
        url=str(endpoint_data.url),
        interval_seconds=endpoint_data.interval_seconds,
        user_id=current_user.id
    )

    db.add(new_endpoint)
    db.commit()
    db.refresh(new_endpoint)

    return new_endpoint


# 2. GET ALL USER ENDPOINTS

@router.get(
    "/",
    response_model=list[EndpointResponse]
)
def get_endpoints(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    endpoints = db.query(Endpoint).filter(
        Endpoint.user_id == current_user.id
    ).all()

    return endpoints


# 3. GET INDIVIDUAL ENDPOINT

@router.get(
    "/{endpoint_id}",
    response_model=EndpointResponse
)
def get_endpoint(
    endpoint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    endpoint = db.query(Endpoint).filter(
        Endpoint.id == endpoint_id,
        Endpoint.user_id == current_user.id
    ).first()

    if not endpoint:
        raise HTTPException(
            status_code=404,
            detail="Endpoint not found"
        )

    return endpoint


# 4. UPDATE ENDPOINT

@router.put(
    "/{endpoint_id}",
    response_model=EndpointResponse
)
def update_endpoint(
    endpoint_id: int,
    endpoint_data: EndpointUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    endpoint = db.query(Endpoint).filter(
        Endpoint.id == endpoint_id,
        Endpoint.user_id == current_user.id
    ).first()

    if not endpoint:
        raise HTTPException(
            status_code=404,
            detail="Endpoint not found"
        )

    update_data = endpoint_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(endpoint, key, value)

    db.commit()
    db.refresh(endpoint)

    return endpoint


# 5. DELETE ENDPOINT

@router.delete(
    "/{endpoint_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_endpoint(
    endpoint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    endpoint = db.query(Endpoint).filter(
        Endpoint.id == endpoint_id,
        Endpoint.user_id == current_user.id
    ).first()

    if not endpoint:
        raise HTTPException(
            status_code=404,
            detail="Endpoint not found"
        )

    db.delete(endpoint)
    db.commit()


# 6. ACTIVATE / DEACTIVATE ENDPOINT

@router.patch(
    "/{endpoint_id}/toggle",
    response_model=EndpointResponse
)
def toggle_endpoint(
    endpoint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    endpoint = db.query(Endpoint).filter(
        Endpoint.id == endpoint_id,
        Endpoint.user_id == current_user.id
    ).first()

    if not endpoint:
        raise HTTPException(
            status_code=404,
            detail="Endpoint not found"
        )

    endpoint.is_active = not endpoint.is_active

    db.commit()
    db.refresh(endpoint)

    return endpoint