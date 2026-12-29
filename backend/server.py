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


# ---- Live detection with a box, using the trained model (Class Activation Map) ----
# The model looks at the whole frame. The box is drawn where the model's own
# features for the predicted class are strongest.
_rescale = next(l for l in model.layers if "rescaling" in l.name)
_base = next(l for l in model.layers if isinstance(l, tf.keras.Model))
_dense = model.layers[-1]
_W = _dense.get_weights()[0]          # (1280, number of classes)
LIVE_THRESHOLD = 0.60


def _cam_box(feats, cls):
    cam = np.tensordot(feats, _W[:, cls], axes=([-1], [0]))   # (7, 7)
    cam = np.maximum(cam, 0)
    if cam.max() <= 0:
        return None
    cam = cam / cam.max()
    small = Image.fromarray((cam * 255).astype("uint8"))
    cam = np.array(small.resize((56, 56), Image.BILINEAR)) / 255.0
    ys, xs = np.where(cam >= 0.5)
    if len(xs) == 0:
        return None
    return [float(xs.min() / 56), float(ys.min() / 56),
            float((xs.max() + 1) / 56), float((ys.max() + 1) / 56)]


@app.route("/detect", methods=["POST"])
def detect():
    if "image" not in request.files:
        return jsonify({"success": False, "error": "No image sent"}), 400
    try:
        threshold = float(request.form.get("conf", LIVE_THRESHOLD))
    except ValueError:
        threshold = LIVE_THRESHOLD
    img = Image.open(request.files["image"]).convert("RGB").resize((224, 224))
    arr = np.expand_dims(np.array(img, dtype="float32"), axis=0)
    feats = _base(_rescale(arr), training=False)
    raw = _dense(tf.reduce_mean(feats, axis=(1, 2))).numpy()[0]
    probs = merge_duplicates(raw)
    order = probs.argsort()[::-1][:3]
    top = [{"class": class_names[i], "confidence": float(probs[i])} for i in order]
    best = int(order[0])
    conf = float(probs[best])
    if conf < threshold:
        return jsonify({"success": True, "detected": False,
                        "message": "Not a fruit or vegetable", "top_predictions": top})
    box = _cam_box(feats.numpy()[0], int(raw.argmax())) or [0.05, 0.05, 0.95, 0.95]
    return jsonify({"success": True, "detected": True, "label": class_names[best],
                    "confidence": conf, "box": box, "top_predictions": top})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
