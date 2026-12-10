FROM python:3.10-slim
WORKDIR /code
ENV PYTHONUNBUFFERED=1 TF_CPP_MIN_LOG_LEVEL=2 DB_PATH=/tmp/history.db
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 7860
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "7860"]
