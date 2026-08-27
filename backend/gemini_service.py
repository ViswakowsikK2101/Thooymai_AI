import os
import json
import google.generativeai as genai
from PIL import Image

class GeminiService:
    def __init__(self):
        self.api_key = os.environ.get("GEMINI_API_KEY")
        if not self.api_key:
            print("WARNING: GEMINI_API_KEY not found in environment variables.")
        else:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-2.0-flash')

    def classify_image(self, image: Image.Image):
        if not self.api_key:
            raise Exception("GEMINI_API_KEY is missing in Render Environment Variables. Please add it!")
            
        # Ensure image is in RGB format (handles transparent PNGs correctly)
        if image.mode != 'RGB':
            image = image.convert('RGB')
            
        prompt = """
        You are Thooymai AI, an expert environmental and waste segregation assistant.
        Analyze the provided image and classify the primary waste item shown.
        Categorize it into one of these strict categories: "cardboard", "glass", "metal", "paper", "plastic", "trash" (use "trash" if it's organic, e-waste, mixed, or doesn't fit the others).
        
        Respond ONLY with a valid JSON object containing EXACTLY these keys:
        - "waste_class": (One of the strict categories mentioned above in lowercase)
        - "item_name": (A highly specific and exact name of the item detected, e.g., "Crushed Coca-Cola Aluminum Can", "Crumpled Amazon Cardboard Box", "Clear Plastic Water Bottle")
        - "confidence": (A float between 0.0 and 1.0 representing your confidence)
        - "edge_cases": (A list of strings noting anything unusual, e.g., ["Food residue detected", "Contains mixed materials"])
        - "explanation": (A clear 2-3 sentence overview of this specific material and item)
        - "recycling_methods": (Step-by-step proper recycling and disposal methods for this exact item)
        - "environmental_impact": (Ecological consequences and benefits of proper disposal)
        """
        
        response = self.model.generate_content(
            [prompt, image],
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.startswith("```"):
            text = text[3:]
        if text.endswith("```"):
            text = text[:-3]
            
        try:
            return json.loads(text.strip())
        except json.JSONDecodeError as e:
            print("Failed to parse Gemini JSON:", text)
            raise Exception(f"Failed to parse Gemini response: {str(e)}")
        
    def chat(self, message: str, context: str):
        if not self.api_key:
            return "I am currently running in offline mode. Please configure the Gemini API key."
            
        prompt = f"""
        You are Thooymai AI, a helpful environmental and waste segregation assistant. 
        The user is asking a follow-up question based on this context: {context}. 
        Keep your response concise, helpful, and directly answer the question.
        
        User: {message}
        Reply:
        """
        response = self.model.generate_content(prompt)
        return response.text.strip()
