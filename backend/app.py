from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import io
from PIL import Image

from model import WasteClassifier
from edge_detection import EdgeCaseDetector
from llm_service import LLMExplanationService

app = FastAPI(title="Thooymai AI API", version="1.0.0")

# CORS - allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models on startup
classifier = None
edge_detector = None
llm_service = None

@app.on_event("startup")
async def startup():
    global classifier, edge_detector, llm_service
    print("Initializing models...")
    try:
        classifier = WasteClassifier()
        edge_detector = EdgeCaseDetector()
        llm_service = LLMExplanationService()
        print("Models initialized successfully.")
    except Exception as e:
        print(f"Error initializing models: {e}")

@app.get("/")
async def root():
    return {"status": "healthy", "service": "Thooymai AI API"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/classify")
async def classify_waste(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image.")

    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # Run classification
        waste_class, confidence = classifier.predict(image)
        
        # Run edge case detection
        edge_cases = edge_detector.detect(image)
        
        # Get LLM explanation
        llm_response = llm_service.generate_explanation(waste_class, confidence, edge_cases)
        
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
