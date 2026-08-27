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

@app.api_route("/", methods=["GET", "HEAD"])
async def root():
    return {"status": "healthy", "service": "Thooymai AI API", "ready": True}

@app.api_route("/health", methods=["GET", "HEAD"])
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
        waste_class, confidence, item_name = clf.predict(image)
        
        # 2. Run edge case detection (humans, animals, plants)
        edge_cases = edge_det.detect(image)
        
        # 3. Get LLM explanation & recycling methods (Groq/Gemini/Fallback)
        llm_response = llm.generate_explanation(waste_class, confidence, edge_cases)
        
        return JSONResponse({
            "waste_class": waste_class,
            "item_name": item_name,
            "confidence": confidence,
            "edge_cases": edge_cases,
            "explanation": llm_response["explanation"],
            "recycling_methods": llm_response["recycling_methods"],
            "environmental_impact": llm_response["environmental_impact"]
        })
        
    except Exception as e:
        print(f"Error processing image: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

from pydantic import BaseModel
class ChatMessage(BaseModel):
    message: str
    context: str

@app.post("/chat")
async def chat(data: ChatMessage):
    try:
        _, _, llm = get_models()
        # Ensure LLM service has Groq or Gemini initialized
        if llm.groq_client:
            completion = llm.groq_client.chat.completions.create(
                model="llama3-8b-8192",
                messages=[
                    {"role": "system", "content": f"You are Thooymai AI, a helpful environmental and waste segregation assistant. The user is asking a follow-up question based on this context: {data.context}. Keep responses concise and helpful."},
                    {"role": "user", "content": data.message}
                ],
                temperature=0.7,
                max_tokens=300
            )
            return {"reply": completion.choices[0].message.content}
        elif llm.gemini_model:
            prompt = f"You are Thooymai AI, an environmental assistant. Context: {data.context}\n\nUser: {data.message}\nReply concisely:"
            response = llm.gemini_model.generate_content(prompt)
            return {"reply": response.text}
        else:
            return {"reply": "I am currently running in offline mode. Please refer to the guidelines provided on the screen."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("app:app", host="0.0.0.0", port=port)
