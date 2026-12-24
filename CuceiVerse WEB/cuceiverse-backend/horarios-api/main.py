"""
Horarios API — FastAPI microservice (Async Version)
===================================================
Expone el scraper de oferta académica de SIIAU como una API HTTP con tareas en segundo plano.

Iniciar:
  uvicorn main:app --port 8020 --reload
"""

import asyncio
import json
import os
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from typing import Optional

from fastapi import BackgroundTasks, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ofertas import exportar_excel, obtener_ciclo_actual, scrape_oferta

app = FastAPI(title="Horarios API", version="1.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Thread pool para correr el scraping bloqueante
executor = ThreadPoolExecutor(max_workers=1)

# Estado global de la tarea en curso
_status = {
    "running": False,
    "last_result": None,
    "last_error": None,
    "total": 0,
    "ciclo": None,
    "centro": None,
    "progress": 0,
    "updated_at": None,
}

CACHE_PATH = "horarios_cache.json"
META_PATH = "horarios_meta.json"


def unicos_por_nrc(datos: list[dict]) -> list[dict]:
    """SIIAU entrega varias veces la misma sección; el NRC es único por ciclo."""
    return list({d["NRC"]: d for d in datos if d.get("NRC")}.values())


def guardar_json(ruta: str, contenido) -> None:
    """Escribe aparte y renombra para no dejar un archivo a medias."""
    temporal = f"{ruta}.tmp"
    with open(temporal, "w", encoding="utf-8") as f:
        json.dump(contenido, f, ensure_ascii=False)
    os.replace(temporal, ruta)


if os.path.exists(CACHE_PATH):
    try:
        with open(CACHE_PATH, "r", encoding="utf-8") as f:
            cached_data = unicos_por_nrc(json.load(f))
            _status["last_result"] = cached_data
            _status["total"] = len(cached_data)
            print(f"[Horarios API] Caché cargado: {len(cached_data)} materias iniciales.")
    except Exception as e:
        print(f"[Horarios API] Error al cargar caché: {e}")

if os.path.exists(META_PATH):
    try:
        with open(META_PATH, "r", encoding="utf-8") as f:
            _status.update({k: v for k, v in json.load(f).items() if k in ("ciclo", "centro", "updated_at")})
    except Exception as e:
        print(f"[Horarios API] Error al cargar metadatos: {e}")


def normalize_str(s: str) -> str:
    if not s: return ""
    return unicodedata.normalize('NFKD', str(s)).encode('ASCII', 'ignore').decode('ASCII').lower()


class ReloadRequest(BaseModel):
    ciclo: Optional[str] = None
    centro: Optional[str] = "D"


def run_scrape_background(ciclo: str, centro: str):
    global _status
    try:
        print(f"[Horarios API] Iniciando background scrape para {ciclo}...")
        datos = unicos_por_nrc(scrape_oferta(ciclo, centro))
        if not datos:
            raise RuntimeError("SIIAU no devolvió materias para este calendario.")

        meta = {
            "ciclo": ciclo,
            "centro": centro,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        guardar_json(CACHE_PATH, datos)
        guardar_json(META_PATH, meta)
        _status.update(meta, last_result=datos, total=len(datos), last_error=None)
        print(f"[Horarios API] {len(datos)} materias guardadas en {CACHE_PATH}")
    except Exception as e:
        print(f"[Horarios API] Error en background scrape: {e}")
        _status["last_error"] = (
            f"No se pudo descargar el calendario {ciclo} de SIIAU. "
            "Se conserva la oferta anterior; intenta más tarde."
        )
    finally:
        _status["running"] = False


@app.get("/ciclo")
def get_ciclo_actual():
    return {"ciclo": obtener_ciclo_actual()}


@app.post("/reload")
async def start_reload(req: ReloadRequest, background_tasks: BackgroundTasks):
    """
    Inicia un nuevo scraping en segundo plano. Retorna inmediatamente.
    """
    global _status

    if _status["running"]:
        return {"ok": True, "message": "Scraping ya en progreso", "running": True}

    ciclo = req.ciclo or obtener_ciclo_actual()
    centro = req.centro or "D"

    _status["running"] = True
    # La oferta anterior se conserva hasta tener la nueva: si SIIAU falla, no se pierde.
    _status["last_error"] = None

    background_tasks.add_task(run_scrape_background, ciclo, centro)

    return {
        "ok": True,
        "message": "Scraping iniciado en segundo plano",
        "running": True,
        "ciclo": ciclo,
        "centro": centro
    }


@app.get("/reload/status")
def reload_status():
    """Retorna el estado de la tarea y el resultado si ya terminó."""
    return {
        "running": _status["running"],
        "hasResult": _status["last_result"] is not None,
        "lastError": _status["last_error"],
        "total": _status["total"],
        "ciclo": _status["ciclo"],
        "centro": _status["centro"],
        "updatedAt": _status["updated_at"],
        "materias": _status["last_result"] if not _status["running"] and _status["last_result"] else None
    }


@app.get("/search")
def search_oferta(
    q: Optional[str] = None,
    profesor: Optional[str] = None,
    materia: Optional[str] = None,
    edificio: Optional[str] = None,
    dia: Optional[str] = None,
    hora: Optional[str] = None,
    limit: int = 15
):
    if not _status["last_result"]:
        return {"error": "No hay datos de oferta cargados. Ejecuta /reload primero.", "materias": []}
    
    resultados = _status["last_result"]
    if q:
        q_norm = normalize_str(q)
        resultados = [m for m in resultados if q_norm in normalize_str(m.get("Materia", "")) or q_norm in normalize_str(m.get("Profesor", ""))]
    if profesor:
        p_norm = normalize_str(profesor)
        resultados = [m for m in resultados if p_norm in normalize_str(m.get("Profesor", ""))]
    if materia:
        m_norm = normalize_str(materia)
        resultados = [m for m in resultados if m_norm in normalize_str(m.get("Materia", ""))]
    if edificio:
        e_norm = normalize_str(edificio)
        resultados = [m for m in resultados if e_norm in normalize_str(m.get("Edificio", ""))]
    if dia:
        d_norm = normalize_str(dia)
        resultados = [m for m in resultados if d_norm in normalize_str(m.get("Dias", ""))]
    if hora:
        resultados = [m for m in resultados if hora in str(m.get("Hora", ""))]
        
    return {"total": len(resultados), "materias": resultados[:limit]}


@app.post("/export")
async def export_oferta(req: ReloadRequest = ReloadRequest()):
    """
    Scraping + exporta a Excel (Bloqueante, pero conservado para scripts).
    """
    ciclo = req.ciclo or obtener_ciclo_actual()
    centro = req.centro or "D"

    loop = asyncio.get_event_loop()
    try:
        datos = await loop.run_in_executor(executor, lambda: scrape_oferta(ciclo, centro))
        ruta = exportar_excel(datos, ciclo, centro)
        return {"ok": True, "archivo": ruta}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok", "service": "horarios-api"}
