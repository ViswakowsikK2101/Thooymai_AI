import os
import json

class LLMExplanationService:
    def __init__(self):
        self.groq_api_key = os.environ.get("GROQ_API_KEY")
        self.gemini_api_key = os.environ.get("GEMINI_API_KEY")
        
        self.groq_client = None
        self.gemini_model = None

        # Initialize Groq if key is present
        if self.groq_api_key:
            try:
                from groq import Groq
                self.groq_client = Groq(api_key=self.groq_api_key)
                print("Groq LLM service configured successfully.")
            except Exception as e:
                print(f"Failed to configure Groq: {e}")

        # Initialize Gemini as secondary option
        if self.gemini_api_key and not self.groq_client:
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.gemini_api_key)
                self.gemini_model = genai.GenerativeModel('gemini-2.0-flash')
                print("Gemini LLM service configured successfully.")
            except Exception as e:
                print(f"Failed to configure Gemini: {e}")

        # Comprehensive fallbacks for each waste class
        self.fallbacks = {
            "cardboard": {
                "explanation": "Cardboard is a heavy-duty paper-based material widely used for packaging and boxes. It is highly recyclable and biodegradable.",
                "recycling_methods": "Flatten the cardboard boxes to save space. Keep it dry and clean from grease or food residue before placing it in the recycling bin.",
                "environmental_impact": "Recycling cardboard saves trees, reduces water usage, and lowers emissions compared to producing new cardboard. Wet or greasy cardboard cannot be recycled."
            },
            "glass": {
                "explanation": "Glass is a 100% recyclable material that can be melted and reformed infinitely without any loss in purity or quality.",
                "recycling_methods": "Rinse glass containers thoroughly to remove food or liquid residue. Do not mix container glass with mirror glass or window panes.",
                "environmental_impact": "Glass takes upwards of a million years to decompose in landfills. Recycling glass reduces energy consumption and raw material extraction."
            },
            "metal": {
                "explanation": "Metal waste includes aluminum cans, tin food cans, and foils. These materials are infinitely recyclable and hold high salvage value.",
                "recycling_methods": "Rinse cans cleanly. Labels can usually stay on. Crush cans where possible to maximize bin space.",
                "environmental_impact": "Recycling aluminum uses 95% less energy than extracting aluminum from virgin bauxite ore, drastically curbing carbon footprints."
            },
            "paper": {
                "explanation": "Paper encompasses newspapers, office paper, notebooks, and cardboard. It can be recycled roughly 5 to 7 times before wood fibers degrade.",
                "recycling_methods": "Keep paper clean, unsoiled, and dry. Avoid recycling thermal paper receipts, waxed paper, or food-greased sheets.",
                "environmental_impact": "Recycling paper preserves forest ecosystems, saves gallons of water, and averts landfill methane emissions."
            },
            "plastic": {
                "explanation": "Plastic is a synthetic polymer material commonly used for bottles, containers, and packaging. Proper segregation is critical due to varied polymer resin types.",
                "recycling_methods": "Inspect the resin code (1-7), empty liquids, and rinse cleanly. Soft film plastics / bags should go to designated retail drop-off points.",
                "environmental_impact": "Plastics take centuries to break down, breaking into dangerous microplastics that bioaccumulate in marine and terrestrial ecosystems."
            },
            "trash": {
                "explanation": "General non-recyclable solid waste including contaminated materials, composite products, and composite food wrappers.",
                "recycling_methods": "Place into regular municipal solid waste bins. Take hazardous items like batteries or e-waste to specialized processing centers.",
                "environmental_impact": "Trash in landfills occupies valuable land and can generate leachate and greenhouse gases. Minimizing waste generation is key."
            }
        }

    def generate_explanation(self, waste_class: str, confidence: float, edge_cases: list):
        edge_case_str = ""
        if edge_cases:
            labels = [ec.get("label", str(ec)) for ec in edge_cases]
            edge_case_str = f"Secondary items or context detected in the image: {', '.join(labels)}. "

        prompt = f"""You are an environmental scientist and waste management expert.
An image was classified as: {waste_class} (model confidence: {confidence:.2f}%).
{edge_case_str}

Please generate an accurate explanation and structured waste management guidance.
Respond ONLY with a valid JSON object containing exactly these 3 keys:
- "explanation": (A clear 2-3 sentence overview of this material)
- "recycling_methods": (Step-by-step proper recycling and disposal methods)
- "environmental_impact": (Ecological consequences and benefits of proper disposal)
"""

        # 1. Try Groq (Ultra-fast)
        if self.groq_client:
            try:
                completion = self.groq_client.chat.completions.create(
                    model="llama-3.1-70b-versatile",
                    messages=[
                        {"role": "system", "content": "You are an expert environmental AI assistant. Output JSON only."},
                        {"role": "user", "content": prompt}
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.3,
                    max_tokens=600
                )
                raw_text = completion.choices[0].message.content
                data = json.loads(raw_text)
                return {
                    "explanation": data.get("explanation", self.fallbacks.get(waste_class, self.fallbacks["trash"])["explanation"]),
                    "recycling_methods": data.get("recycling_methods", self.fallbacks.get(waste_class, self.fallbacks["trash"])["recycling_methods"]),
                    "environmental_impact": data.get("environmental_impact", self.fallbacks.get(waste_class, self.fallbacks["trash"])["environmental_impact"])
                }
            except Exception as e:
                print(f"Error calling Groq API: {e}")

        # 2. Try Gemini
        if self.gemini_model:
            try:
                response = self.gemini_model.generate_content(prompt)
                text = response.text.strip()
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
                print(f"Error calling Gemini API: {e}")

        # 3. Fallback
        return self._get_fallback(waste_class)

    def _get_fallback(self, waste_class: str):
        return self.fallbacks.get(waste_class, self.fallbacks["trash"])
