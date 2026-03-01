"""
Real-Time Face Detection for Windows
===================================

Fixed version for Windows camera issues.
Uses multiple backends to find the best working one.

Features:
- Real-time face detection from webcam
- Green bounding boxes around detected faces  
- FPS display
- Press 'q' to quit

Installation:
    pip install opencv-python numpy

Usage:
    python face_detection_windows.py
"""

import cv2
import numpy as np
import time
import sys


def get_available_cameras():
    """Check which camera indices are available."""
    available = []
    for i in range(5):
        cap = cv2.VideoCapture(i)
        if cap.isOpened():
            ret, frame = cap.read()
            if ret and frame is not None:
                available.append(i)
                print(f"  Camera {i}: OK")
            cap.release()
    return available


def create_video_capture_windows():
    """
    Try multiple methods to open camera on Windows.
    
    Returns:
        VideoCapture object or None
    """
    # Try different backends in order of preference
    backends = [
        (cv2.CAP_ANY, "Default"),
        (cv2.CAP_DSHOW, "DirectShow"),
        (cv2.CAP_MSMF, "MediaFoundation"),
    ]
    
    # Try different resolutions
    resolutions = [(640, 480), (320, 240), (1280, 720)]
    
    for backend, backend_name in backends:
        for camera_idx in [0, 1]:
            for width, height in resolutions:
                print(f"Trying camera {camera_idx} with {backend_name} at {width}x{height}...")
                
                cap = cv2.VideoCapture(camera_idx + backend)
                
                if cap.isOpened():
                    # Try to read a frame
                    for _ in range(5):  # Try multiple times
                        ret, frame = cap.read()
                        if ret and frame is not None and frame.size > 0:
                            print(f"✅ Success with camera {camera_idx}, {backend_name}, {width}x{height}")
                            # Set the resolution
                            cap.set(3, width)
                            cap.set(4, height)
                            return cap
                    
                    cap.release()
    
    return None


def load_face_detector():
    """Load Haar Cascade face detector."""
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    )
    return face_cascade


def detect_faces(image, face_cascade):
    """Detect faces in the image."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    faces = face_cascade.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(30, 30)
    )
    
    return faces


def draw_results(frame, faces, fps, face_count):
    """Draw bounding boxes and info on frame."""
    # Draw green rectangle around each face
    for (x, y, w, h) in faces:
        cv2.rectangle(frame, (x, y), (x + w, y + h), (0, 255, 0), 3)
        cv2.putText(frame, "Face", (x, y - 10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
    
    # FPS
    cv2.putText(frame, f"FPS: {fps:.1f}", (10, 30),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
    
    # Face count
    cv2.putText(frame, f"Faces: {face_count}", (10, 65),
                cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
    
    # Instructions
    cv2.putText(frame, "Press 'q' to quit", (10, frame.shape[0] - 15),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, (150, 150, 150), 2)
    
    return frame


def main():
    print("=" * 50)
    print("   Real-Time Face Detection for Windows")
    print("=" * 50)
    print()
    
    # Check available cameras first
    print("Checking available cameras...")
    cameras = get_available_cameras()
    print(f"Found {len(cameras)} camera(s): {cameras}")
    print()
    
    if not cameras:
        print("❌ No cameras found!")
        print("\nTroubleshooting tips:")
        print("1. Make sure camera is not used by another app")
        print("2. Check Windows Settings > Privacy > Camera")
        print("3. Try restarting your computer")
        print("4. Update your camera drivers")
        return
    
    # Initialize camera
    print("[1/3] Initializing camera...")
    cap = create_video_capture_windows()
    if cap is None:
        print("\n❌ Could not open any camera")
        return
    print()
    
    # Load face detector
    print("[2/3] Loading face detector...")
    face_cascade = load_face_detector()
    print()
    
    # Start detection
    print("[3/3] Starting detection...")
    print("-" * 50)
    print("✅ READY! Press 'q' to quit")
    print("-" * 50)
    print()
    
    prev_time = time.time()
    frame_count = 0
    fps = 0
    consecutive_errors = 0
    
    try:
        while True:
            ret, frame = cap.read()
            
            if not ret or frame is None or frame.size == 0:
                consecutive_errors += 1
                print(f"Frame error ({consecutive_errors})...")
                if consecutive_errors > 10:
                    print("Too many errors, stopping...")
                    break
                time.sleep(0.1)
                continue
            
            consecutive_errors = 0
            
            # Flip for selfie view
            frame = cv2.flip(frame, 1)
            
            # Detect faces
            faces = detect_faces(frame, face_cascade)
            face_count = len(faces)
            
            # Calculate FPS
            frame_count += 1
            if frame_count % 10 == 0:
                current_time = time.time()
                fps = 10 / (current_time - prev_time)
                prev_time = current_time
            
            # Draw results
            frame = draw_results(frame, faces, fps, face_count)
            
            # Display
            cv2.imshow('Face Detection - Press Q to Quit', frame)
            
            # Check for quit
            key = cv2.waitKey(1) & 0xFF
            if key == ord('q') or key == ord('Q'):
                print("\n👋 Exiting...")
                break
                
    except KeyboardInterrupt:
        print("\n⚠️ Interrupted")
    
    except Exception as e:
        print(f"\n❌ Error: {e}")
    
    finally:
        cap.release()
        cv2.destroyAllWindows()
        print("✅ Done!")


if __name__ == "__main__":
    main()
