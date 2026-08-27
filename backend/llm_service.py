import os
import json
import google.generativeai as genai

class LLMExplanationService:
    def __init__(self):
        self.api_key = os.environ.get("GEMINI_API_KEY")
        self.is_configured = False
        
        if self.api_key:
            try:
                genai.configure(api_key=self.api_key)
                # Ensure we use a stable fast model
                self.model = genai.GenerativeModel('gemini-2.0-flash')
                self.is_configured = True
            except Exception as e:
                print(f"Failed to configure Gemini: {e}")
                
        # Comprehensive fallbacks for each waste class
        self.fallbacks = {
            "cardboard": {
                "explanation": "Cardboard is a heavy-duty paper-based material widely used for packaging and boxes. It is highly recyclable and biodegradable.",
                "recycling_methods": "Flatten the cardboard boxes to save space. Keep it dry and clean from grease or food residue before placing it in the recycling bin.",
                "environmental_impact": "Recycling cardboard saves trees, reduces water usage, and lowers emissions compared to producing new cardboard. However, wet or greasy cardboard cannot be properly recycled."
            },
            "glass": {
                "explanation": "Glass is a hard, brittle substance typically transparent or translucent. It is 100% recyclable and can be recycled endlessly without loss in quality or purity.",
                "recycling_methods": "Rinse glass containers to remove food residue. Separate by color if required by local facilities. Do not mix with broken window glass or mirrors.",
                "environmental_impact": "Glass takes thousands of years to decompose in landfills. Recycling glass reduces the need for raw materials like sand and lowers energy consumption in manufacturing."
            },
            "metal": {
                "explanation": "Metal waste typically includes aluminum cans, tin cans, and foil. These materials are highly valuable in the recycling industry.",
                "recycling_methods": "Rinse metal cans to remove food residue. You do not need to remove labels. Crush cans if possible to save space in the recycling bin.",
                "environmental_impact": "Recycling metal, especially aluminum, saves up to 95% of the energy needed to produce new metal from raw ore. It significantly reduces mining and greenhouse gas emissions."
            },
            "paper": {
                "explanation": "Paper includes newspapers, magazines, office paper, and mail. It is one of the most widely recycled materials but can only be recycled a limited number of times before fibers shorten.",
                "recycling_methods": "Keep paper clean and dry. Do not recycle paper that is heavily soiled with food, grease, or mixed with plastic (like some glossy wrappers).",
                "environmental_impact": "Recycling paper saves trees, conserves water, and reduces landfill waste. Decomposing paper in landfills produces methane, a potent greenhouse gas."
            },
            "plastic": {
                "explanation": "Plastic is a synthetic material made from diverse organic polymers. It is durable and lightweight but poses significant environmental challenges due to its slow degradation rate.",
                "recycling_methods": "Check the recycling number (1-7) on the plastic. Rinse containers to remove food residue. Do not recycle plastic bags in standard curbside bins; they require specialized drop-off points.",
                "environmental_impact": "Plastics take hundreds of years to break down, often fragmenting into harmful microplastics that pollute oceans and harm wildlife."
            },
            "trash": {
                "explanation": "Trash represents general municipal solid waste that cannot be easily recycled or composted. This includes mixed materials, heavily soiled items, and non-recyclable plastics.",
                "recycling_methods": "Dispose of in standard garbage bins. For specific items like batteries or electronics, find specialized hazardous waste disposal facilities.",
                "environmental_impact": "Excessive trash goes to landfills where it takes up space and can leach toxins into the soil and water. Reducing consumption and reusing items is crucial."
            }
        }

    def generate_explanation(self, waste_class: str, confidence: float, edge_cases: list):
        if not self.is_configured:
            return self._get_fallback(waste_class)
            
        edge_case_str = ""
        if edge_cases:
            labels = [ec["label"] for ec in edge_cases]
            edge_case_str = f"The following were also detected in the image: {', '.join(labels)}. "
            
        prompt = f'''
You are an expert environmental scientist and waste management specialist.

An image was classified as: {waste_class} (confidence: {confidence:.2f}%)
{edge_case_str}

Please provide:
1. A brief description of this type of waste
2. Detailed recycling methods for this waste type
3. Environmental impact if not properly disposed
4. Recommendations for proper disposal

Format your response as valid JSON with exact keys: "explanation", "recycling_methods", "environmental_impact". 
Do not include markdown code blocks, just raw JSON.
'''

        try:
            response = self.model.generate_content(prompt)
            text = response.text.strip()
            
            # Clean up potential markdown code blocks
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]
                
            data = json.loads(text.strip())
            return {
                "explanation": data.get("explanation", self.fallbacks.get(waste_class, self.fallbacks["trash"])["explanation"]),
                "recycling_methods": data.get("recycling_methods", self.fallbacks.get(waste_class, self.fallbacks["trash"])["recycling_methods"]),
                "environmental_impact": data.get("environmental_impact", self.fallbacks.get(waste_class, self.fallbacks["trash"])["environmental_impact"])
            }
        except Exception as e:
            print(f"Error generating explanation from LLM: {e}")
            return self._get_fallback(waste_class)

    def _get_fallback(self, waste_class: str):
        # Default to trash if class is unknown
        return self.fallbacks.get(waste_class, self.fallbacks["trash"])
