import os
import uuid
import shutil
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from ultralytics import YOLO

app = FastAPI(title="TrackSafe AI Microservice")

# Enable CORS for the frontend/Node backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

OUTPUT_DIR = "outputs"
INPUT_DIR = "inputs"

os.makedirs(OUTPUT_DIR, exist_ok=True)
os.makedirs(INPUT_DIR, exist_ok=True)

# Mount the outputs directory so the frontend can access the images via URL
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

# Load Models - Using absolute paths as requested
try:
    relevance_model = YOLO("C:/Users/BOMMA VARSHINI/Downloads/besttt.pt")
    print("Relevance model loaded successfully from Downloads.")
except Exception as e:
    print(f"Warning: Failed to load relevance model: {e}")
    relevance_model = None

try:
    defect_model = YOLO("C:/Users/BOMMA VARSHINI/Downloads/best.pt")
    print("Defect model loaded successfully from Downloads.")
except Exception as e:
    print(f"Warning: Failed to load defect model: {e}")
    defect_model = None

@app.post("/predict")
def predict_image(image: UploadFile = File(...)):
    if not relevance_model or not defect_model:
        return {
            "status": "Error",
            "message": "Models not loaded. Ensure relevance.pt and defect.pt are in the ai_backend folder."
        }

    # 1. Save uploaded file temporarily
    filename = image.filename if image.filename else "image.jpg"
    file_ext = os.path.splitext(filename)[1]
    if not file_ext:
        file_ext = ".jpg"
        
    unique_id = str(uuid.uuid4())
    input_filename = f"{unique_id}_input{file_ext}"
    input_path = os.path.join(INPUT_DIR, input_filename)
    
    with open(input_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
        
    # 2. Run Relevance Model (besttt.pt)
    # Check if the image contains railway tracks
    rel_results = relevance_model(input_path)
    
    # If no detections in relevance model, mark as irrelevant
    if len(rel_results[0].boxes) == 0:
        return {
            "status": "Irrelevant",
            "message": "Irrelevant image. Please upload a valid railway track image."
        }

    # 3. If Relevant, run Defect Detection Model (best.pt)
    def_results = defect_model(input_path)
    res = def_results[0]
    
    # Check if any defects were detected
    if len(res.boxes) == 0:
        return {
            "status": "No Defect",
            "message": "No defect detected in the uploaded image."
        }

    # 4. Save the output image with YOLO detections visualized
    output_filename = f"{unique_id}_output{file_ext}"
    output_path = os.path.join(OUTPUT_DIR, output_filename)
    res.save(filename=output_path)
    
    # 5. Extract Classes, Confidence, and Calculate Risk Level
    detected_classes = []
    confidence_scores = []
    
    for box in res.boxes:
        cls_id = int(box.cls[0].item())
        conf = round(float(box.conf[0].item()), 4)
        class_name = res.names[cls_id]
        
        detected_classes.append(class_name)
        confidence_scores.append(conf)
        
    # Determine the primary defect (highest confidence) for risk assessment
    max_conf = max(confidence_scores) if confidence_scores else 0
    
    # User's Risk Rules: 0-30%: low, 31-70: medium, 71-100: high
    risk_level = "Low"
    if max_conf > 0.70:
        risk_level = "High"
    elif max_conf > 0.30:
        risk_level = "Medium"
        
    return {
        "status": "Relevant",
        "detected_classes": detected_classes,
        "confidence_scores": confidence_scores,
        "risk_level": risk_level,
        "output_image_path": f"/outputs/{output_filename}"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
