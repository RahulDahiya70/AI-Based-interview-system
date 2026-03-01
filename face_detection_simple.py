"""
Simple Real-Time Face Detection using Python and OpenCV
======================================================

This script uses Haar Cascade classifier which is built into OpenCV.
No external model files needed - it just works!

Features:
- Real-time face detection from webcam
- Green bounding boxes around detected faces
- FPS (Frames Per Second) display
- Face count display
- Press 'q' to quit

Usage:
    pip install opencv-python numpy
    python face_detection_simple.py
"""

import cv2
import numpy as np
import time


def create_video_capture():
    """
    Initialize webcam with optimal settings.
    
    Returns:
        VideoCapture object or None if failed
    """
    # Try to open the default camera (ID 0)
    cap = cv2.VideoCapture(0)
    
    # Check if camera opened successfully
    if not cap.isOpened():
        print("❌ ERROR: Could not open webcam")
        print("   - Check if camera is connected")
        print("   - Check if other apps are using the camera")
        print("   - Try restarting your computer")
        return None
    
    # Set camera properties for better performance
    cap.set(3, 640)  # Width
    cap.set(4, 480)  # Height
    cap.set(5, 30)   # FPS
    
    print("✅ Camera opened successfully!")
    return cap


def load_face_detector():
    """
    Load the built-in Haar Cascade face detector.
    
    OpenCV comes with pre-trained classifiers for:
    - Face detection (frontal and profile)
    - Eye detection
    - Smile detection
    - etc.
    
    Returns:
        CascadeClassifier object
    """
    # Get the path to Haar Cascade XML file
    # This is bundled with OpenCV
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    )
    
    print("✅ Face detector loaded!")
    return face_cascade


def detect_faces(image, face_cascade):
    """
    Detect faces in the image using Haar Cascade.
    
    Args:
        image: Input frame (color or grayscale)
        face_cascade: The cascade classifier
        
    Returns:
        List of tuples (x, y, w, h) representing face rectangles
    """
    # Convert to grayscale for better detection
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # Detect faces
    # Parameters:
    # - scaleFactor: How much image is resized (1.1 = 10% reduction)
    #   Smaller = more accurate but slower
    # - minNeighbors: How many detections needed to confirm a face
    #   Higher = fewer false positives
    # - minSize: Minimum face size in pixels
    faces = face_cascade.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(30, 30)
    )
    
    return faces


def draw_results(frame, faces, fps, face_count):
    """
    Draw bounding boxes and information on the frame.
    
    Args:
        frame: Input video frame
        faces: List of face rectangles
        fps: Current FPS value
        face_count: Number of faces detected
        
    Returns:
        Modified frame with drawings
    """
    # Draw green rectangle around each face
    for (x, y, w, h) in faces:
        # Draw rectangle
        cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 3)
        
        # Add label
        cv2.putText(
            frame,
            "Face",
            (x, y - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 255, 0),
            2
        )
    
    # Add FPS counter (top-left)
    fps_text = f"FPS: {fps:.1f}"
    cv2.putText(
        frame,
        fps_text,
        (10, 30),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (0, 255, 0),
        2
    )
    
    # Add face count (below FPS)
    count_text = f"Faces: {face_count}"
    cv2.putText(
        frame,
        count_text,
        (10, 65),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (0, 255, 0),
        2
    )
    
    # Add instructions (bottom)
    cv2.putText(
        frame,
        "Press 'q' to quit",
        (10, frame.shape[0] - 15),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.6,
        (150, 150, 150),
        2
    )
    
    return frame


def main():
    """Main function to run face detection."""
    
    print("=" * 50)
    print("   Real-Time Face Detection")
    print("   Using OpenCV + Haar Cascade")
    print("=" * 50)
    print()
    
    # Step 1: Initialize camera
    print("[1/3] Initializing camera...")
    cap = create_video_capture()
    if cap is None:
        return
    print()
    
    # Step 2: Load face detector
    print("[2/3] Loading face detector...")
    face_cascade = load_face_detector()
    print()
    
    # Step 3: Start detection loop
    print("[3/3] Starting detection...")
    print("-" * 50)
    print("✅ READY! Press 'q' to quit")
    print("-" * 50)
    print()
    
    # Variables for FPS calculation
    prev_time = time.time()
    frame_count = 0
    fps = 0
    
    try:
        while True:
            # Capture frame
            ret, frame = cap.read()
            if not ret:
                print("❌ Error: Failed to capture frame")
                break
            
            # Flip horizontally for selfie view
            frame = cv2.flip(frame, 1)
            
            # Detect faces
            faces = detect_faces(frame, face_cascade)
            face_count = len(faces)
            
            # Calculate FPS every 10 frames
            frame_count += 1
            if frame_count % 10 == 0:
                current_time = time.time()
                fps = 10 / (current_time - prev_time)
                prev_time = current_time
            
            # Draw results
            frame = draw_results(frame, faces, fps, face_count)
            
            # Display frame
            cv2.imshow('Face Detection - Press Q to Quit', frame)
            
            # Check for quit key
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q') or key == ord('Q'):
                print("\n👋 Exiting...")
                break
                
    except KeyboardInterrupt:
        print("\n⚠️ Interrupted by user")
    
    except Exception as e:
        print(f"\n❌ Error: {e}")
    
    finally:
        # Cleanup
        cap.release()
        cv2.destroyAllWindows()
        print("✅ Cleanup complete. Goodbye!")


if __name__ == "__main__":
    main()
