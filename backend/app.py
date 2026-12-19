"""Crop Disease Advisor - backend API (FastAPI).

Run locally:   uvicorn app:app --reload
Docs page:     http://127.0.0.1:8000/docs

If model/crop_model.keras does not exist yet, the API starts in DEMO mode and
returns fake (but correctly shaped) predictions, so the frontend can be built
before the real model is ready.
"""
import io
import json
import os
import re
import sqlite3
import threading
import time

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps, UnidentifiedImageError

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.environ.get("MODEL_PATH", os.path.join(BASE_DIR, "model", "crop_model.keras"))
CLASSES_PATH = os.environ.get("CLASSES_PATH", os.path.join(BASE_DIR, "model", "class_names.json"))
ADVICE_PATH = os.path.join(BASE_DIR, "diseases.json")
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE_DIR, "history.db"))

IMG_SIZE = 224
MIN_CONFIDENCE = float(os.environ.get("MIN_CONFIDENCE", "0.60"))
MAX_UPLOAD_BYTES = 8 * 1024 * 1024
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}
DISCLAIMER = ("This is automated guidance only. Please confirm with your local "
              "agriculture officer before applying any treatment.")


def normalize(name: str) -> str:
    return re.sub(r"[^a-z0-9]", "", name.lower())


# ---------- load advice content ----------
with open(ADVICE_PATH, encoding="utf-8") as f:
    ADVICE = json.load(f)
ADVICE_BY_KEY = {normalize(k): v for k, v in ADVICE.items()}

# ---------- load model (or demo mode) ----------
MODEL = None
DEMO_MODE = False
if os.path.exists(MODEL_PATH) and os.path.exists(CLASSES_PATH):
    import tensorflow as tf
    MODEL = tf.keras.models.load_model(MODEL_PATH)
    with open(CLASSES_PATH, encoding="utf-8") as f:
        CLASS_NAMES = json.load(f)
else:
    DEMO_MODE = True
    CLASS_NAMES = sorted(ADVICE.keys())
    print("[WARN] Model files not found - running in DEMO mode (fake predictions).")

_predict_lock = threading.Lock()

# ---------- tiny history database (optional feature) ----------
def init_db():
    try:
        con = sqlite3.connect(DB_PATH)
        con.execute("""CREATE TABLE IF NOT EXISTS scans(
            id INTEGER PRIMARY KEY AUTOINCREMENT, ts REAL, disease TEXT, confidence REAL)""")
        con.commit()
        con.close()
        return True
    except Exception as e:  # read-only disk etc. -> just skip history
        print("[WARN] history disabled:", e)
        return False


HISTORY_ON = init_db()


def log_scan(disease, confidence):
    if not HISTORY_ON:
        return
    try:
        con = sqlite3.connect(DB_PATH)
        con.execute("INSERT INTO scans(ts, disease, confidence) VALUES (?,?,?)",
                    (time.time(), disease, confidence))
        con.commit()
        con.close()
    except Exception:
        pass  # never let logging break a prediction


# ---------- app ----------
# The developer pages (/docs, /openapi.json, /history) are OFF for the public.
# Turn them on only on your own laptop:  set ENABLE_DOCS=1  (PowerShell: $env:ENABLE_DOCS="1")
ENABLE_DOCS = os.environ.get("ENABLE_DOCS", "0") == "1"
FRONTEND_DIR = os.environ.get("FRONTEND_DIR", os.path.join(os.path.dirname(BASE_DIR), "frontend"))

app = FastAPI(
    title="Crop Disease Advisor API", version="1.0",
    docs_url="/docs" if ENABLE_DOCS else None,
    redoc_url=None,
    openapi_url="/openapi.json" if ENABLE_DOCS else None,
)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


def advice_for(class_name: str) -> dict:
    info = ADVICE_BY_KEY.get(normalize(class_name), {})
    return {
        "disease": info.get("display_name", class_name.replace("___", " - ").replace("_", " ")),
        "crop": info.get("crop"),
        "is_healthy": info.get("is_healthy", "healthy" in class_name.lower()),
        "symptoms": info.get("symptoms", ""),
        "treatment": info.get("treatment", []),
        "prevention": info.get("prevention", []),
    }


def prepare_image(data: bytes) -> np.ndarray:
    try:
        img = Image.open(io.BytesIO(data))
        img = ImageOps.exif_transpose(img).convert("RGB")  # fix phone-camera rotation
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="Could not read the image. Please upload a JPG or PNG photo.")
    img = img.resize((IMG_SIZE, IMG_SIZE))
    # The model normalizes internally, so pass raw 0-255 pixel values.
    return np.expand_dims(np.asarray(img, dtype="float32"), axis=0)


def run_model(x: np.ndarray) -> np.ndarray:
    if DEMO_MODE:
        rng = np.random.default_rng(int(x.sum()) % (2**32))
        p = rng.dirichlet(np.ones(len(CLASS_NAMES)) * 0.05)
        return p
    with _predict_lock:
        return MODEL(x, training=False).numpy()[0]


@app.get("/api")
def api_info():
    return {"name": "Crop Disease Advisor API", "demo_mode": DEMO_MODE}


@app.get("/health")
def health():
    return {"status": "ok", "demo_mode": DEMO_MODE, "classes": len(CLASS_NAMES)}


@app.get("/classes")
def classes():
    return {"classes": [advice_for(c)["disease"] for c in CLASS_NAMES]}


@app.post("/predict")
def predict(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail="Please upload a JPG, PNG or WebP image.")
    data = file.file.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="Image is too large (maximum 8 MB).")
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    probs = run_model(prepare_image(data))
    order = np.argsort(probs)[::-1]
    top = int(order[0])
    confidence = float(probs[top])

    alternatives = [
        {"disease": advice_for(CLASS_NAMES[i])["disease"], "confidence": round(float(probs[i]), 3)}
        for i in order[1:3]
    ]

    if confidence < MIN_CONFIDENCE:
        log_scan(None, confidence)
        return {
            "disease": None,
            "confidence": round(confidence, 3),
            "message": "Not sure about this photo. Take a clear, close photo of one leaf in good light and try again.",
            "alternatives": [{"disease": advice_for(CLASS_NAMES[i])["disease"],
                              "confidence": round(float(probs[i]), 3)} for i in order[:3]],
            "disclaimer": DISCLAIMER,
            "demo_mode": DEMO_MODE,
        }

    result = advice_for(CLASS_NAMES[top])
    result.update({"confidence": round(confidence, 3), "alternatives": alternatives,
                   "disclaimer": DISCLAIMER, "demo_mode": DEMO_MODE})
    log_scan(result["disease"], confidence)
    return result


@app.get("/history")
def history(limit: int = 20):
    if not ENABLE_DOCS:  # keep scan history private on the public site
        raise HTTPException(status_code=404, detail="Not found")
    if not HISTORY_ON:
        return {"scans": []}
    limit = max(1, min(limit, 100))
    con = sqlite3.connect(DB_PATH)
    rows = con.execute("SELECT ts, disease, confidence FROM scans ORDER BY id DESC LIMIT ?",
                       (limit,)).fetchall()
    con.close()
    return {"scans": [{"time": r[0], "disease": r[1], "confidence": r[2]} for r in rows]}


# ---------- the website itself ----------
# If the ../frontend folder exists, the same address that serves the API also serves the
# website, so people just open one link. This MUST stay at the very end of the file
# (API routes above are matched first).
if os.path.isdir(FRONTEND_DIR):
    from fastapi.staticfiles import StaticFiles
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="site")
