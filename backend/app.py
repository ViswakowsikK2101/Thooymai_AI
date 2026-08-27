from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import io
from PIL import Image

from gemini_service import GeminiService

app = FastAPI(title="Thooymai AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

gemini = None

def get_gemini():
    global gemini
    if gemini is None:
        gemini = GeminiService()
    return gemini

@app.on_event("startup")
async def startup():
    print("Starting up Thooymai AI API...")
    get_gemini()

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
        svc = get_gemini()
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # 1. Exact Vision Classification using Gemini 2.0 Flash
        result = svc.classify_image(image)
        
        return JSONResponse(result)
        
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
        svc = get_gemini()
        reply = svc.chat(data.message, data.context)
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("app:app", host="0.0.0.0", port=port)
