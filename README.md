# Crop Disease Advisor

Upload a photo of a leaf -> a MobileNetV2 model identifies the crop disease -> the app shows
symptoms, what to do, and prevention (English / Hindi / Kannada interface).

```
ml/         training, evaluation, fine-tuning scripts (run in Google Colab or Kaggle)
backend/    FastAPI service (/predict) + diseases.json advice for 38 classes
frontend/   static website (HTML/CSS/JS) - deploy on Netlify or Vercel
docs/       report, screenshots, classes.json (the 38 expected class names)
```

## 0. Quick local demo (no model needed)
The backend starts in **demo mode** (fake predictions) if `backend/model/` is empty - handy for building the UI first.

```bash
cd backend
python -m venv venv && source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload                              # http://127.0.0.1:8000/docs
```
In a second terminal: open `frontend/index.html` with VS Code **Live Server**.
`frontend/config.js` already points to `http://127.0.0.1:8000`.

## 1. Train the model (Person A) - Google Colab, GPU on
```python
# Cell 1 - Drive + Kaggle data
from google.colab import drive; drive.mount('/content/drive')
# upload kaggle.json via the Files panel, then:
!mkdir -p ~/.kaggle && cp kaggle.json ~/.kaggle/ && chmod 600 ~/.kaggle/kaggle.json
!kaggle datasets download -d abdallahalidev/plantvillage-dataset
!unzip -q plantvillage-dataset.zip -d /content/data
!ls /content/data            # find the folder named 'color' (38 class subfolders)

# Cell 2 - get the code (upload the ml/ folder to Colab, or git clone your repo)
!git clone https://github.com/<owner>/crop-disease-advisor.git
%cd crop-disease-advisor/ml
!pip -q install scikit-learn matplotlib

# Cell 3 - train (about 20-40 min on a T4). Quick test first: add --max-per-class 100 --epochs1 1 --epochs2 1
!python train.py --data "/content/data/plantvillage dataset/color" --out /content/drive/MyDrive/crop_project
```
Outputs (`crop_model.keras`, `class_names.json`, confusion matrix, curves, report, metrics.json) land in Drive.
Copy `crop_model.keras` and `class_names.json` to `backend/model/`.

### Improve it on real photos (PlantDoc)
```bash
python prepare_plantdoc.py --src <PlantDoc>/train --dst /content/pd/train
python prepare_plantdoc.py --src <PlantDoc>/test  --dst /content/pd/test
python evaluate.py --model crop_model.keras --classes class_names.json --data /content/pd/test      # BEFORE
python finetune.py --model crop_model.keras --classes class_names.json \
       --real /content/pd/train --replay "/content/data/plantvillage dataset/color" --out finetuned_model.keras
python evaluate.py --model finetuned_model.keras --classes class_names.json --data /content/pd/test  # AFTER
```
If you like the fine-tuned model, save/copy it as `backend/model/crop_model.keras`.

## 2. Backend (Person B)
```bash
cd backend
python check_advice.py        # every model class has advice?
pytest -q                     # tests (demo mode or real model)
```
Deploy: Hugging Face Space (SDK = Docker). Upload `app.py`, `diseases.json`, `requirements.txt`,
`Dockerfile`, `model/`; use `HF_SPACE_README.md` as the Space's `README.md`.
API: `GET /health`, `POST /predict` (form field `file`), `GET /classes`, `GET /history`.

## 3. Frontend (Person C)
Edit `frontend/config.js` -> set `API_URL` to the Space URL (`https://<user>-<space>.hf.space`).
Deploy `frontend/` on Netlify (base/publish directory `frontend`, no build command).

## Notes
* The model contains its own preprocessing: send raw 0-255 pixels (the backend already does).
* Use the same TensorFlow major/minor version for training (Colab) and serving (`requirements.txt`).
* Predictions below 60% confidence return "not sure" (`MIN_CONFIDENCE` env var changes this).
* Advice texts are general guidance without pesticide doses. Have them reviewed against ICAR / state university sources.
* The Hindi and Kannada UI texts should be checked by a native speaker.
