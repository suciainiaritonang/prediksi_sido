from fastapi import APIRouter, HTTPException

from app.services.data_service import DataService

router = APIRouter()
_service = DataService()


@router.get("/data")
def get_stock_data(refresh: bool = False):
    try:
        data = _service.fetch_data(force_refresh=refresh)
        stats = _service.get_statistics(data)
        return {"data": data, "statistics": stats}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/status")
def cache_status():
    return {"cached": _service.is_cached()}
