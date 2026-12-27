import threading
import cv2
import numpy as np
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from ultralytics import YOLOWorld

NAMES = [
 "apple","banana","beetroot","bell pepper","cabbage","carrot","cauliflower","chili pepper",
 "corn","cucumber","eggplant","garlic","ginger","grapes","jalapeno","kiwi","lemon","lettuce",
 "mango","onion","orange","pear","peas","pineapple","pomegranate","potato","radish",
 "soybean","spinach","sweet potato","tomato","turnip","watermelon",
 "strawberry","peach","plum","cherry","avocado","papaya","guava","coconut","fig","lime",
 "grapefruit","tangerine","melon","apricot","blueberry","raspberry","pumpkin","zucchini",
 "broccoli","celery","kale","leek","mushroom","okra","asparagus","red cabbage","red onion",
 "green beans",
]
IMGSZ = 320   # smaller = faster, larger = more accurate

app = Flask(__name__, static_folder=None)
CORS(app)
lock = threading.Lock()

model = YOLOWorld("yolov8s-worldv2.pt")
model.set_classes(NAMES)
print(len(NAMES), "names loaded")


@app.route("/")
def index():
    return send_from_directory(".", "live_boxes.html")


@app.route("/detect", methods=["POST"])
def detect():
    if "frame" not in request.files:
        return jsonify({"success": False, "error": "No frame sent"}), 400
    try:
        conf = float(request.form.get("conf", 0.25))
    except ValueError:
        conf = 0.25
    data = np.frombuffer(request.files["frame"].read(), np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None:
        return jsonify({"success": False, "error": "Bad frame"}), 400
    with lock:
        result = model.predict(img, conf=conf, imgsz=IMGSZ, verbose=False)[0]
    detections = []
    for b in result.boxes:
        x1, y1, x2, y2 = b.xyxyn[0].tolist()
        detections.append({
            "label": result.names[int(b.cls[0])],
            "confidence": float(b.conf[0]),
            "box": [x1, y1, x2, y2],
        })
    return jsonify({"success": True, "detections": detections})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, threaded=True)
