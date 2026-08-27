from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import io
from PIL import Image
import gradio as gr

from model import WasteClassifier
from edge_detection import EdgeCaseDetector
from llm_service import LLMExplanationService

app = FastAPI(title="Thooymai AI API", version="1.0.0")

# CORS - allow all origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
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
    print("Initializing models on startup...")
    get_models()
    print("Models initialized successfully.")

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
        clf, edge_det, llm = get_models()
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # Run classification
        waste_class, confidence = clf.predict(image)
        
        # Run edge case detection
        edge_cases = edge_det.detect(image)
        
        # Get LLM explanation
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

def gradio_predict(img):
    if img is None:
        return {"error": "No image provided"}
    try:
        clf, edge_det, llm = get_models()
        waste_class, confidence = clf.predict(img)
        edge_cases = edge_det.detect(img)
        llm_response = llm.generate_explanation(waste_class, confidence, edge_cases)
        return {
            "waste_class": waste_class,
            "confidence": confidence,
            "edge_cases": edge_cases,
            "explanation": llm_response["explanation"],
            "recycling_methods": llm_response["recycling_methods"],
            "environmental_impact": llm_response["environmental_impact"]
        }
    except Exception as e:
        return {"error": str(e)}

demo = gr.Interface(
    fn=gradio_predict,
    inputs=gr.Image(type="pil", label="Upload Waste Image"),
    outputs=gr.JSON(label="Classification & Insights"),
    title="Thooymai AI - Smart Garbage Segregation Assistant",
    description="API is live! You can use this interactive interface or query POST /classify directly."
)

app = gr.mount_gradio_app(app, demo, path="/gradio")

if __name__ == "__main__":
    demo.launch(server_name="0.0.0.0", server_port=7860)
