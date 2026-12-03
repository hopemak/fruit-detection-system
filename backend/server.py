import os
import json
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__)
CORS(app)  # lets your frontend call this server

model = tf.keras.models.load_model(os.path.join(BASE, "best_model.keras"))
class_names = json.load(open(os.path.join(BASE, "class_names.json")))

@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image sent"}), 400

    img = Image.open(request.files["image"]).convert("RGB").resize((224, 224))
    arr = np.expand_dims(np.array(img, dtype="float32"), axis=0)  # keep 0-255, the model rescales itself
    probs = model.predict(arr, verbose=0)[0]

    top3 = probs.argsort()[::-1][:3]
    if probs[top3[0]] < 0.60:
        return jsonify({"success": False, "error": "Not sure what this is. It may not be one of the supported fruits or vegetables."}), 422
    return jsonify({
        "success": True,
        "prediction": class_names[top3[0]],
        "confidence": float(probs[top3[0]]),
        "top3": [{"label": class_names[i], "confidence": float(probs[i])} for i in top3],
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))