"""Verify that every class the model knows has an entry in diseases.json.
Run:  python check_advice.py            (after copying class_names.json into model/)
"""
import json, re, sys

def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())

classes = json.load(open("model/class_names.json", encoding="utf-8"))
advice = {norm(k) for k in json.load(open("diseases.json", encoding="utf-8"))}
missing = [c for c in classes if norm(c) not in advice]
print("Classes in model:", len(classes))
print("Missing advice  :", missing if missing else "none - all good")
sys.exit(1 if missing else 0)
