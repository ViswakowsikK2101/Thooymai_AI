FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Use CPU-only torch
RUN pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu

EXPOSE 7860 10000

# Use shell form to evaluate the $PORT environment variable, falling back to 7860 for HF Spaces
CMD uvicorn app:app --host 0.0.0.0 --port ${PORT:-7860}
