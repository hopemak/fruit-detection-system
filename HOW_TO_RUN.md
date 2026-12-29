# How to run the project

Project folder: ~/Documents/projects/fruit-detection-system

## 1. Backend (uses the trained model best_model.keras)
    cd ~/Documents/projects/fruit-detection-system/backend
    python server.py
Ready when it prints: Running on http://127.0.0.1:5000

## 2. Frontend (the website)
    cd ~/Documents/projects/fruit-detection-system/frontend
    npm install        (only the first time)
    npm run dev
Open the link it prints (usually http://localhost:5173)

## Pages
- Recognize: upload a photo, the trained model names the fruit or vegetable.
- Live Detect (/live): live camera, a box and the name come from the trained model.
  If the model is not confident enough it says: This is NOT a fruit or vegetable.

Both pages need the backend running. Do not activate yolo-env for the backend.
