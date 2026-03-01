/**
 * usePoseDetection Hook
 * Custom hook for managing pose detection state and operations
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { 
  poseDetectionConfig, 
  analyzePose as analyzePoseUtils, 
  drawPoseSkeleton 
} from '../utils/poseDetection';

/**
 * Custom hook for pose detection
 * @param {Object} options - Configuration options
 * @returns {Object} Pose detection state and methods
 */
export const usePoseDetection = (options = {}) => {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPose, setCurrentPose] = useState({
    posture: 'unknown',
    armPosition: 'unknown',
    headTilt: 'neutral',
    headNod: 'none',
    gestures: [],
    confidence: 0
  });

  const poseDetectionRef = useRef(null);
  const previousPoseRef = useRef(null);
  const isInitialized = useRef(false);

  // Initialize MediaPipe Pose
  const initialize = useCallback(async () => {
    if (isInitialized.current) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const { Pose } = await import('@mediapipe/pose');
      
      poseDetectionRef.current = new Pose({
        locateFile: poseDetectionConfig.locateFile,
        modelComplexity: poseDetectionConfig.modelComplexity,
        smoothLandmarks: poseDetectionConfig.smoothLandmarks,
        minDetectionConfidence: poseDetectionConfig.minDetectionConfidence,
        minTrackingConfidence: poseDetectionConfig.minTrackingConfidence
      });

      // Set up results callback
      poseDetectionRef.current.onResults((results) => {
        if (results.poseLandmarks) {
          // Use previous pose for gesture detection
          const poseData = analyzePoseUtils(results.poseLandmarks, previousPoseRef.current);
          setCurrentPose(poseData);
          previousPoseRef.current = poseData;
        } else {
          setCurrentPose({
            posture: 'unknown',
            armPosition: 'unknown',
            headTilt: 'neutral',
            headNod: 'none',
            gestures: [],
            confidence: 0
          });
        }
      });

      isInitialized.current = true;
      setIsModelLoaded(true);
    } catch (err) {
      console.error('Failed to initialize pose detection:', err);
      setError(err.message || 'Failed to initialize pose detection model');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Detect pose in a video frame
  const detect = useCallback(async (video) => {
    if (!poseDetectionRef.current || !video) return null;

    try {
      await poseDetectionRef.current.send({ image: video });
      return poseDetectionRef.current;
    } catch (err) {
      console.error('Pose detection error:', err);
      return null;
    }
  }, []);

  // Get current pose landmarks
  const getLandmarks = useCallback(() => {
    return poseDetectionRef.current?.results?.poseLandmarks || null;
  }, []);

  // Draw pose skeleton on canvas
  const draw = useCallback((ctx, landmarks, canvas) => {
    if (ctx && landmarks) {
      drawPoseSkeleton(ctx, landmarks, canvas);
    }
  }, []);

  // Analyze pose manually
  const analyze = useCallback((landmarks) => {
    const poseData = analyzePoseUtils(landmarks, previousPoseRef.current);
    setCurrentPose(poseData);
    previousPoseRef.current = poseData;
    return poseData;
  }, []);

  // Get current gesture list
  const getGestures = useCallback(() => {
    return currentPose.gestures || [];
  }, [currentPose.gestures]);

  // Reset pose detection state
  const reset = useCallback(() => {
    setCurrentPose({
      posture: 'unknown',
      armPosition: 'unknown',
      headTilt: 'neutral',
      headNod: 'none',
      gestures: [],
      confidence: 0
    });
    previousPoseRef.current = null;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isInitialized.current = false;
      poseDetectionRef.current = null;
      previousPoseRef.current = null;
    };
  }, []);

  return {
    // State
    isModelLoaded,
    isLoading,
    error,
    currentPose,
    
    // Methods
    initialize,
    detect,
    getLandmarks,
    draw,
    analyze,
    getGestures,
    reset
  };
};

export default usePoseDetection;
