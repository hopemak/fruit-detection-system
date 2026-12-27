import time
import cv2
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

model = YOLOWorld("yolov8s-worldv2.pt")
model.set_classes(NAMES)
print(len(NAMES), "names loaded")

cap = cv2.VideoCapture(0, getattr(cv2, "CAP_DSHOW", 0))
while True:
    ok, frame = cap.read()
    if not ok:
        print("Cannot read from the camera")
        break
    t0 = time.time()
    result = model.predict(frame, conf=0.25, imgsz=320, verbose=False)[0]
    shown = result.plot()
    fps = 1.0 / max(time.time() - t0, 1e-6)
    cv2.putText(shown, "%.1f fps" % fps, (10, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
    cv2.imshow("Fruit and vegetable detector (press q to quit)", shown)
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break
cap.release()
cv2.destroyAllWindows()
