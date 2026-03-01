"""
Real-Time Face Detection System using Python and OpenCV
========================================================

This script performs real-time face detection using the webcam.
It uses OpenCV's DNN module with a deep learning model (Caffe model)
for more accurate face detection compared to Haar Cascade.

Features:
- Real-time face detection from webcam
- Green bounding boxes around detected faces
- FPS (Frames Per Second) display
- Press 'q' to quit

Author: AI Assistant
"""

# Import required libraries
import cv2          # OpenCV library for computer vision
import numpy as np  # NumPy for numerical operations
import time         # Time module for FPS calculation


def load_face_detection_model():
    """
    Load the pre-trained face detection model using OpenCV's DNN module.
    
    We use the ResNet-SSD model trained on the CAFFE dataset.
    This model is more accurate than Haar Cascade for face detection.
    
    Returns:
        net: The loaded deep learning network
        blob: Image preprocessing parameters
    """
    # Path to the pre-trained model files
    # These are Caffe model files for face detection
    model_file = "res10_300x300_ssd_iter_140000.caffemodel"
    config_file = "deploy.prototxt.txt"
    
    # Load the pre-trained model into OpenCV's DNN module
    # DNN (Deep Neural Network) module allows us to use trained neural networks
    net = cv2.dnn.readNetFromCaffe(config_file, model_file)
    
    # Define preprocessing parameters for the input images
    # These values are based on the model's training configuration
    blob = cv2.dnn.BlobFromImage(
        cv2.resize(cv2.imread("opencv-logo.png"), (300, 300)),  # Sample image for size reference
        1.0,                    # Scale factor
        (300, 300),            # Input size (width, height)
        (104.0, 177.0, 123.0) # Mean values to subtract (BGR format)
    )
    
    return net, blob


def detect_faces_dnn(image, net):
    """
    Detect faces in an image using the deep learning model.
    
    Args:
        image: Input image frame from webcam
        net: Pre-trained deep learning network
        
    Returns:
        detections: List of detected faces with confidence scores
    """
    # Get dimensions of the input image
    h, w = image.shape[:2]
    
    # Preprocess the image for the neural network
    # Convert image to a blob (binary large object) format
    blob = cv2.dnn.blobFromImage(
        cv2.resize(image, (300, 300)),  # Resize to model's input size
        1.0,                              # Scale factor
        (300, 300),                       # Target size
        (104.0, 177.0, 123.0)           # Mean subtraction (BGR)
    )
    
    # Set the preprocessed image as input to the neural network
    net.setInput(blob)
    
    # Run forward pass through the network to get detections
    # Returns a 4D array with detection results
    detections = net.forward()
    
    return detections, h, w


def draw_face_boxes(image, detections, h, w, confidence_threshold=0.5):
    """
    Draw green bounding boxes around detected faces.
    
    Args:
        image: Input image frame
        detections: Detection results from the neural network
        h, w: Image height and width
        confidence_threshold: Minimum confidence to consider a detection
        
    Returns:
        image: Image with bounding boxes drawn
        face_count: Number of faces detected
    """
    face_count = 0
    
    # Loop through all detections
    # The detections array has shape [1, 1, num_detections, 7]
    # Each detection has: [image_id, class_id, confidence, x1, y1, x2, y2]
    for i in range(detections.shape[2]):
        # Get the confidence score of this detection
        confidence = detections[0, 0, i, 2]
        
        # Only process detections above the confidence threshold
        if confidence > confidence_threshold:
            face_count += 1
            
            # Get bounding box coordinates (normalized 0-1, convert to pixel values)
            box = detections[0, 0, i, 3:7] * np.array([w, h, w, h])
            x1, y1, x2, y2 = box.astype("int")
            
            # Draw a green rectangle around the face
            # Parameters: image, top-left, bottom-right, color (BGR), thickness
            cv2.rectangle(image, (x1, y1), (x2, y2), (0, 255, 0), 2)
            
            # Add confidence score text above the box
            text = f"Face: {confidence * 100:.1f}%"
            cv2.putText(
                image, 
                text, 
                (x1, y1 - 10),           # Position above the box
                cv2.FONT_HERSHEY_SIMPLEX, # Font type
                0.5,                       # Font scale
                (0, 255, 0),              # Color (green)
                2                          # Thickness
            )
    
    return image, face_count


def calculate_fps(prev_time, frame_count):
    """
    Calculate and display FPS (Frames Per Second).
    
    Args:
        prev_time: Previous frame timestamp
        frame_count: Current frame number
        
    Returns:
        current_time: Current timestamp for next calculation
        fps: Calculated FPS value
    """
    current_time = time.time()
    
    # Calculate FPS every 30 frames to make it more stable
    if frame_count % 30 == 0:
        fps = 1 / (current_time - prev_time)
        return current_time, fps
    
    return prev_time, 0


def main():
    """
    Main function to run the face detection system.
    
    This function:
    1. Initializes the webcam
    2. Loads the face detection model
    3. Processes each frame in real-time
    4. Displays results with bounding boxes and FPS
    """
    print("=" * 60)
    print("Real-Time Face Detection System")
    print("=" * 60)
    print("Press 'q' to quit the application")
    print("=" * 60)
    
    # Initialize the webcam
    # 0 is the default camera ID (usually the built-in webcam)
    # You can change this to 1, 2, etc. for external cameras
    video_capture = cv2.VideoCapture(0)
    
    # Check if webcam opened successfully
    if not video_capture.isOpened():
        print("Error: Could not open webcam. Please check your camera connection.")
        return
    
    # Set webcam resolution (optional, for better performance)
    video_capture.set(3, 640)  # Width
    video_capture.set(4, 480)  # Height
    
    # Load the face detection model
    print("Loading face detection model...")
    try:
        net, _ = load_face_detection_model()
        print("Model loaded successfully!")
    except Exception as e:
        print(f"Error loading model: {e}")
        print("Falling back to Haar Cascade classifier...")
        
        # Fallback to Haar Cascade if DNN model files are not available
        # Haar Cascade is a machine learning approach
        face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        net = None
    
    # Variables for FPS calculation
    prev_time = time.time()
    frame_count = 0
    fps = 0
    
    print("\nStarting face detection... Press 'q' to exit.\n")
    
    # Main processing loop
    while True:
        # Capture frame-by-frame
        ret, frame = video_capture.read()
        
        # If frame was not captured successfully, break the loop
        if not ret:
            print("Error: Failed to capture frame")
            break
        
        # Flip the frame horizontally for a more natural selfie-view
        frame = cv2.flip(frame, 1)
        
        # Detect faces
        if net is not None:
            # Use deep learning model
            detections, h, w = detect_faces_dnn(frame, net)
            frame, face_count = draw_face_boxes(frame, detections, h, w)
        else:
            # Use Haar Cascade fallback
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(
                gray, 
                scaleFactor=1.1,    # How much the image is reduced
                minNeighbors=5,       # How many neighbors each rectangle should have
                minSize=(30, 30)     # Minimum face size
            )
            
            # Draw boxes around detected faces
            face_count = 0
            for (x, y, w, h) in faces:
                face_count += 1
                cv2.rectangle(frame, (x, y), (x+w, y+h), (0, 255, 0), 2)
                cv2.putText(
                    frame, 
                    "Face", 
                    (x, y - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5, 
                    (0, 255, 0),
                    2
                )
        
        # Calculate and display FPS
        frame_count += 1
        prev_time, fps = calculate_fps(prev_time, frame_count)
        
        # Add FPS counter to the frame
        fps_text = f"FPS: {fps:.1f}" if fps > 0 else "FPS: --"
        cv2.putText(
            frame,
            fps_text,
            (10, 30),                    # Position
            cv2.FONT_HERSHEY_SIMPLEX,   # Font
            1.0,                          # Font scale
            (0, 255, 0),                  # Color (green)
            2                              # Thickness
        )
        
        # Add face count to the frame
        cv2.putText(
            frame,
            f"Faces Detected: {face_count}",
            (10, 70),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 0),
            2
        )
        
        # Display the resulting frame
        cv2.imshow('Real-Time Face Detection', frame)
        
        # Check for 'q' key press to exit
        # cv2.waitKey(1) waits 1ms for a key press
        if cv2.waitKey(1) & 0xFF == ord('q'):
            print("\nExiting application...")
            break
    
    # Cleanup: Release the webcam and close all windows
    video_capture.release()
    cv2.destroyAllWindows()
    
    print("Application closed successfully!")


# Entry point - run main function when script is executed directly
if __name__ == "__main__":
    main()
