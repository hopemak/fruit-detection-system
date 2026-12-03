import json
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

app = Flask(__name__)
CORS(app)

model = tf.keras.models.load_model("best_model.keras")
class_names = json.load(open("class_names.json"))

@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image sent"}), 400

    img = Image.open(request.files["image"]).convert("RGB").resize((224, 224))
    arr = np.expand_dims(np.array(img, dtype="float32"), axis=0)
    probs = model.predict(arr, verbose=0)[0]

    top3 = probs.argsort()[::-1][:3]
    return jsonify({
        "prediction": class_names[top3[0]],
        "confidence": float(probs[top3[0]]),
        "top3": [{"label": class_names[i], "confidence": float(probs[i])} for i in top3],
    })

if __name__ == "__main__":
    app.run(port=5000, debug=False)
