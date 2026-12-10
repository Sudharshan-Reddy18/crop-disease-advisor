"""Run with:  pytest -q      (works in demo mode and with the real model)"""
import io
from fastapi.testclient import TestClient
from PIL import Image
from app import app

client = TestClient(app)


def fake_jpg():
    buf = io.BytesIO()
    Image.new("RGB", (300, 200), (30, 140, 40)).save(buf, "JPEG")
    return buf.getvalue()


def test_health():
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_rejects_text_file():
    r = client.post("/predict", files={"file": ("a.txt", b"hello", "text/plain")})
    assert r.status_code == 400


def test_rejects_corrupt_image():
    r = client.post("/predict", files={"file": ("a.jpg", b"not an image", "image/jpeg")})
    assert r.status_code == 400


def test_predict_shape():
    r = client.post("/predict", files={"file": ("leaf.jpg", fake_jpg(), "image/jpeg")})
    assert r.status_code == 200
    body = r.json()
    assert "confidence" in body and "alternatives" in body
    if body["disease"] is not None:
        for key in ("crop", "symptoms", "treatment", "prevention", "is_healthy"):
            assert key in body


def test_classes():
    assert len(client.get("/classes").json()["classes"]) >= 1
