# Thooymai AI Backend

This is the FastAPI backend for the **Thooymai AI** (Smart Garbage Segregation Assistant) application.

## Features

- **Waste Classification**: Uses ResNet50 (PyTorch) to classify waste into 6 categories (cardboard, glass, metal, paper, plastic, trash).
- **Edge Case Detection**: Uses Vision Transformer (ViT) to detect edge cases like humans, animals, or plants in the image frame.
- **LLM Explanations**: Generates context-aware recycling instructions and environmental impacts using Gemini 2.0-flash (with robust offline fallbacks).

## Local Development

1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # Or `venv\Scripts\activate` on Windows
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   # For local CPU usage, also install:
   pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
   ```

3. Set up Environment Variables:
   ```bash
   export GEMINI_API_KEY="your-google-gemini-api-key"
   ```

4. Run the server:
   ```bash
   uvicorn app:app --host 0.0.0.0 --port 7860 --reload
   ```

5. Visit `http://localhost:7860/docs` to view the API documentation.

## Deployment to Hugging Face Spaces

This backend is designed to run in a Docker Space on Hugging Face.

1. Create a new Space on Hugging Face.
2. Select **Docker** as the SDK.
3. Push these files to the Space.
4. Add your `GEMINI_API_KEY` to the Space's Secrets.
5. The Space will automatically build the image and serve the API on port 7860.
