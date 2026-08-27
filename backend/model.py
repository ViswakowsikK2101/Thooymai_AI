import torch
import torch.nn as nn
from torchvision.models import resnet50, ResNet50_Weights
from PIL import Image
import torchvision.transforms as transforms

class WasteClassifier:
    def __init__(self):
        # We load ResNet50 with ImageNet weights
        self.weights = ResNet50_Weights.IMAGENET1K_V2
        self.model = resnet50(weights=self.weights)
        self.model.eval()
        
        # Preprocessing as expected by the model
        self.preprocess = self.weights.transforms()
        
        # We get the ImageNet category names mapping
        self.imagenet_categories = self.weights.meta["categories"]
        
        # Waste categories mapping
        # Maps subsets of ImageNet class names or keywords to our 6 waste classes.
        self.waste_mapping = {
            "cardboard": ["carton", "envelope", "packet", "box", "cardboard"],
            "glass": ["water_bottle", "wine_bottle", "beer_glass", "goblet", "pop_bottle", "beaker", "pitcher", "carafe", "measuring_cup"],
            "metal": ["can_opener", "corkscrew", "beer_bottle", "safety_pin", "nail", "screw", "padlock", "chain", "bucket", "pot", "pan"],
            "paper": ["book_jacket", "envelope", "newspaper", "comic_book", "menu", "book", "magazine", "paper", "toilet_tissue"],
            "plastic": ["water_bottle", "plastic_bag", "rubber_eraser", "bucket", "nipple", "pill_bottle", "lotion", "hair_spray", "plastic"],
            "trash": ["diaper", "toilet_tissue", "paper_towel", "trash", "waste", "garbage"]
        }
        
        self.default_class = "trash"

    def predict(self, image: Image.Image):
        # Ensure image is in RGB
        if image.mode != "RGB":
            image = image.convert("RGB")
            
        # Preprocess the image
        img_tensor = self.preprocess(image).unsqueeze(0)
        
        # Get predictions
        with torch.no_grad():
            output = self.model(img_tensor)
            probabilities = torch.nn.functional.softmax(output[0], dim=0)
            
        # Get top 5 predictions
        top5_prob, top5_catid = torch.topk(probabilities, 5)
        
        # Aggregate confidences for waste categories
        waste_confidences = {
            "cardboard": 0.0,
            "glass": 0.0,
            "metal": 0.0,
            "paper": 0.0,
            "plastic": 0.0,
            "trash": 0.0
        }
        
        for i in range(top5_prob.size(0)):
            prob = top5_prob[i].item()
            cat_id = top5_catid[i].item()
            imagenet_class = self.imagenet_categories[cat_id].lower()
            
            # Map ImageNet class to waste category
            assigned = False
            for waste_class, keywords in self.waste_mapping.items():
                if any(keyword in imagenet_class for keyword in keywords):
                    waste_confidences[waste_class] += prob
                    assigned = True
                    
            if not assigned:
                waste_confidences["trash"] += (prob * 0.1)

        # Get the top specific item name from the first prediction
        top_cat_id = top5_catid[0].item()
        item_name = self.imagenet_categories[top_cat_id].replace("_", " ").title()

        # Find the category with max confidence
        best_class = max(waste_confidences.items(), key=lambda x: x[1])
        
        # If the model is extremely uncertain
        if best_class[1] < 0.05:
            return self.default_class, max(0.5, best_class[1]), item_name
            
        return best_class[0], min(best_class[1] + 0.3, 0.99), item_name
