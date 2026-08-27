from transformers import pipeline
from PIL import Image

class EdgeCaseDetector:
    def __init__(self):
        # We use a ViT model for edge case detection (humans, animals, plants)
        self.classifier = pipeline('image-classification', model='google/vit-base-patch16-224')
        
        # Define keywords for edge cases
        self.edge_classes = {
            "human": ["person", "jean", "suit", "jersey", "lab coat", "gown", "t-shirt", "face", "man", "woman", "child"],
            "animal": ["dog", "cat", "bird", "fish", "terrier", "retriever", "spaniel", "hound", "fox", "bear", "lion", "tiger", "animal"],
            "plant": ["flower", "tree", "plant", "daisy", "rose", "grass", "leaf", "shrub", "bush"]
        }

    def detect(self, image: Image.Image):
        # Run the pipeline with top_k=10
        try:
            predictions = self.classifier(image, top_k=10)
        except Exception as e:
            print(f"Error during edge case detection: {e}")
            return []
            
        detected_edges = []
        seen_labels = set()
        
        for pred in predictions:
            label = pred['label'].lower()
            score = pred['score']
            
            # Skip low confidence predictions
            if score < 0.1:
                continue
                
            # Check against our edge classes
            for edge_type, keywords in self.edge_classes.items():
                if any(keyword in label for keyword in keywords):
                    if edge_type not in seen_labels:
                        detected_edges.append({
                            "label": edge_type,
                            "confidence": float(score),
                            "detail": label
                        })
                        seen_labels.add(edge_type)
                        
        return detected_edges
