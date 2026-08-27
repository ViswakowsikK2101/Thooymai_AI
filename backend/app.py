from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import io
from PIL import Image

from model import WasteClassifier
from edge_detection import EdgeCaseDetector
from llm_service import LLMExplanationService

app = FastAPI(title="Thooymai AI API", version="1.0.0")

# CORS - allow all origins for frontend requests (Vercel, Localhost, etc.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lazy model initialization
classifier = None
edge_detector = None
llm_service = None

def get_models():
    global classifier, edge_detector, llm_service
    if classifier is None:
        classifier = WasteClassifier()
    if edge_detector is None:
        edge_detector = EdgeCaseDetector()
    if llm_service is None:
        llm_service = LLMExplanationService()
    return classifier, edge_detector, llm_service

@app.on_event("startup")
async def startup():
    print("Starting up Thooymai AI API...")
    try:
        get_models()
        print("Models initialized successfully.")
    except Exception as e:
        print(f"Model warm-up note: {e}")

@app.get("/")
async def root():
    return {"status": "healthy", "service": "Thooymai AI API", "ready": True}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/classify")
async def classify_waste(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be a valid image.")

    try:
        clf, edge_det, llm = get_models()
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # 1. Run waste classification (ResNet50)
        waste_class, confidence = clf.predict(image)
        
        # 2. Run edge case detection (humans, animals, plants)
        edge_cases = edge_det.detect(image)
        
        # 3. Get LLM explanation & recycling methods (Gemini or Fallback)
        llm_response = llm.generate_explanation(waste_class, confidence, edge_cases)
        
        return JSONResponse({
            "waste_class": waste_class,
            "confidence": confidence,
            "edge_cases": edge_cases,
            "explanation": llm_response["explanation"],
            "recycling_methods": llm_response["recycling_methods"],
            "environmental_impact": llm_response["environmental_impact"]
        })
        
    except Exception as e:
        print(f"Error processing image: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("app:app", host="0.0.0.0", port=port)
