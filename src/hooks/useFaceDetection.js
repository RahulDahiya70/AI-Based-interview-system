/**
 * useFaceDetection Hook
 * Custom hook for managing face detection state and operations
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { faceDetectionConfig, analyzeEmotion, drawFaceBox, getDetectionConfidence } from '../utils/faceDetection';

/**
 * Custom hook for face detection
 * @param {Object} options - Configuration options
 * @returns {Object} Face detection state and methods
 */
export const useFaceDetection = (options = {}) => {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentEmotion, setCurrentEmotion] = useState({
    emotion: 'neutral',
    intensities: { neutral: 100 }
  });
  const [faceDetected, setFaceDetected] = useState(false);
  const [detection, setDetection] = useState(null);

  const faceDetectionRef = useRef(null);
  const isInitialized = useRef(false);

  // Initialize MediaPipe Face Detection
  const initialize = useCallback(async () => {
    if (isInitialized.current) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const { FaceDetection } = await import('@mediapipe/face_detection');
      
      faceDetectionRef.current = new FaceDetection({
        locateFile: faceDetectionConfig.locateFile,
        model: faceDetectionConfig.model,
        minDetectionConfidence: faceDetectionConfig.minDetectionConfidence
      });

      // Set up results callback
      faceDetectionRef.current.onResults((results) => {
        if (results.detections && results.detections.length > 0) {
          const largestFace = results.detections.reduce((largest, face) => {
            const largestBox = largest?.boundingBox?.width || 0;
            const currentBox = face.boundingBox?.width || 0;
            return currentBox > largestBox ? face : largest;
          }, null);

          setDetection(largestFace);
          setFaceDetected(true);
        } else {
          setDetection(null);
          setFaceDetected(false);
        }
      });

      isInitialized.current = true;
      setIsModelLoaded(true);
    } catch (err) {
      console.error('Failed to initialize face detection:', err);
      setError(err.message || 'Failed to initialize face detection model');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Detect faces in a video frame
  const detect = useCallback(async (video) => {
    if (!faceDetectionRef.current || !video) return null;

    try {
      await faceDetectionRef.current.send({ image: video });
      return faceDetectionRef.current;
    } catch (err) {
      console.error('Face detection error:', err);
      return null;
    }
  }, []);

  // Analyze emotion from landmarks
  const analyze = useCallback((landmarks) => {
    const emotionData = analyzeEmotion(landmarks);
    setCurrentEmotion(emotionData);
    return emotionData;
  }, []);

  // Draw face detection visualization on canvas
  const draw = useCallback((ctx, box, canvas) => {
    if (ctx && box?.boundingBox) {
      drawFaceBox(ctx, box.boundingBox, canvas);
    }
  }, []);

  // Get detection confidence score
  const getConfidence = useCallback(() => {
    if (!detection) return 0;
    return getDetectionConfidence(detection);
  }, [detection]);

  // Reset face detection state
  const reset = useCallback(() => {
    setCurrentEmotion({ emotion: 'neutral', intensities: { neutral: 100 } });
    setFaceDetected(false);
    setDetection(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isInitialized.current = false;
      faceDetectionRef.current = null;
    };
  }, []);

  return {
    // State
    isModelLoaded,
    isLoading,
    error,
    currentEmotion,
    faceDetected,
    detection,
    
    // Methods
    initialize,
    detect,
    analyze,
    draw,
    getConfidence,
    reset
  };
};

export default useFaceDetection;
