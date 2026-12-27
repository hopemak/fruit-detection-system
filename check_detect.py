import faulthandler, sys, time, traceback
faulthandler.enable()

def say(msg):
    print(msg, flush=True)

try:
    say("1. importing...")
    import cv2
    from ultralytics import YOLOWorld
    say("   opencv " + cv2.__version__)

    say("2. loading model...")
    model = YOLOWorld("yolov8s-worldv2.pt")
    model.set_classes(["apple", "banana", "orange", "mango", "grapes", "lemon", "tomato",
                       "potato", "carrot", "onion", "cucumber", "watermelon", "pineapple", "bell pepper"])
    say("   model ready")

    say("3. opening camera...")
    cap = cv2.VideoCapture(0, getattr(cv2, "CAP_DSHOW", 0))
    say("   camera opened: " + str(cap.isOpened()))
    ok, frame = cap.read()
    cap.release()
    say("   frame read: " + str(ok))
    if not ok:
        say("   CAMERA PROBLEM: close Zoom/Teams/Camera app and try again")
        sys.exit(1)
    cv2.imwrite("frame.jpg", frame)
    say("   saved frame.jpg, size " + str(frame.shape))

    say("4. running detection...")
    t0 = time.time()
    result = model.predict(frame, conf=0.10, imgsz=320, verbose=False)[0]
    say("   took %.2f seconds" % (time.time() - t0))
    say("   boxes found: " + str(len(result.boxes)))
    for b in result.boxes:
        say("   - %s %.2f" % (result.names[int(b.cls[0])], float(b.conf[0])))
    cv2.imwrite("result.jpg", result.plot())
    say("5. saved result.jpg (frame with boxes drawn)")
    say("DONE. Open frame.jpg and result.jpg in this folder.")
except SystemExit:
    raise
except Exception:
    say("ERROR:")
    traceback.print_exc()
    sys.stdout.flush()
