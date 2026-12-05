import os
import json
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

BASE = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__)
CORS(app)

model = tf.keras.models.load_model(os.path.join(BASE, "best_model.keras"))
class_names = json.load(open(os.path.join(BASE, "class_names.json")))
index = {name: i for i, name in enumerate(class_names)}

# Classes that are the same item under different names.
# Their probabilities are added together under the first name.
GROUPS = {
    "bell pepper": ["bell pepper", "capsicum", "paprika"],
    "corn": ["corn", "sweetcorn"],
}
CONFIDENCE_THRESHOLD = 0.60


def merge_duplicates(probs):
    probs = probs.copy()
    for main, members in GROUPS.items():
        idx = [index[m] for m in members if m in index]
        if main in index and idx:
            total = probs[idx].sum()
            probs[idx] = 0
            probs[index[main]] = total
    return probs


@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"success": False, "error": "No image sent"}), 400

    img = Image.open(request.files["image"]).convert("RGB").resize((224, 224))
    arr = np.expand_dims(np.array(img, dtype="float32"), axis=0)
    probs = merge_duplicates(model.predict(arr, verbose=0)[0])

    top3 = probs.argsort()[::-1][:3]
    if probs[top3[0]] < CONFIDENCE_THRESHOLD:
        return jsonify({
            "success": False,
            "error": "Not sure what this is. It may not be one of the supported fruits or vegetables.",
        }), 422

    return jsonify({
        "success": True,
        "prediction": class_names[top3[0]],
        "confidence": float(probs[top3[0]]),
        "top_predictions": [{"class": class_names[i], "confidence": float(probs[i])} for i in top3],
        "top3": [{"label": class_names[i], "confidence": float(probs[i])} for i in top3],
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
