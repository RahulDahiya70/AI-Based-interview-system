/**
 * useAnalysis Hook
 * Main hook that orchestrates face detection, pose detection, and personality analysis
 */
import { useState, useRef, useCallback, useEffect } from 'react';
import { useFaceDetection } from './useFaceDetection';
import { usePoseDetection } from './usePoseDetection';
import { analyzePersonality, DEFAULT_PERSONALITY } from '../utils/personalityAnalysis';

/**
 * Custom hook for comprehensive interview analysis
 * @param {Object} options - Configuration options
 * @returns {Object} Analysis state and methods
 */
export const useAnalysis = (options = {}) => {
  const {
    enableEmotion = true,
    enablePose = true,
    showFaceBoxes = true,
    showPoseSkeleton = false
  } = options;

  // Analysis state
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Personality state
  const [personality, setPersonality] = useState(DEFAULT_PERSONALITY);

  // History state
  const [emotionHistory, setEmotionHistory] = useState([]);
  const [gestureHistory, setGestureHistory] = useState([]);

  // FPS tracking
  const [fps, setFps] = useState(0);
  const frameCountRef = useRef(0);
  const lastFpsUpdateRef = useRef(Date.now());

  // Refs for video and canvas
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  // Use face detection and pose detection hooks
  const faceDetection = useFaceDetection();
  const poseDetection = usePoseDetection();

  // Current analysis data (combined)
  const [currentAnalysis, setCurrentAnalysis] = useState({
    emotion: { emotion: 'neutral', intensities: { neutral: 100 } },
    pose: {
      posture: 'unknown',
      armPosition: 'unknown',
      headTilt: 'neutral',
      gestures: [],
      confidence: 0
    },
    personality: DEFAULT_PERSONALITY
  });

  // Initialize all detection models
  const initialize = useCallback(async () => {
    if (isInitialized) return;

    setIsLoading(true);
    setError(null);

    try {
      // Initialize both models in parallel
      await Promise.all([
        enableEmotion ? faceDetection.initialize() : Promise.resolve(),
        enablePose ? poseDetection.initialize() : Promise.resolve()
      ]);

      setIsInitialized(true);
    } catch (err) {
      console.error('Failed to initialize analysis:', err);
      setError(err.message || 'Failed to initialize analysis models');
    } finally {
      setIsLoading(false);
    }
  }, [enableEmotion, enablePose, faceDetection, poseDetection, isInitialized]);

  // Process a single frame
  const processFrame = useCallback(async (video) => {
    if (!video || !isActive || isPaused) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    // Update canvas dimensions
    if (canvas && video.readyState === 4) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    let emotionData = currentAnalysis.emotion;
    let poseData = currentAnalysis.pose;

    // Process face detection
    if (enableEmotion && faceDetection.isModelLoaded) {
      await faceDetection.detect(video);
      // Use the emotion from the hook state
      emotionData = faceDetection.currentEmotion;
      
      // Draw face boxes if enabled
      if (showFaceBoxes && ctx && faceDetection.detection) {
        faceDetection.draw(ctx, faceDetection.detection, canvas);
      }

      // Update emotion history
      if (emotionData.emotion) {
        setEmotionHistory(prev => {
          const newHistory = [...prev, {
            emotion: emotionData.emotion,
            confidence: emotionData.intensities[emotionData.emotion] || 50,
            timestamp: Date.now()
          }];
          // Keep last 60 entries
          return newHistory.slice(-60);
        });
      }
    }

    // Process pose detection
    if (enablePose && poseDetection.isModelLoaded) {
      await poseDetection.detect(video);
      poseData = poseDetection.currentPose;

      // Draw pose skeleton if enabled
      if (showPoseSkeleton && ctx) {
        const landmarks = poseDetection.getLandmarks();
        if (landmarks) {
          poseDetection.draw(ctx, landmarks, canvas);
        }
      }

      // Update gesture history
      if (poseData.gestures?.length > 0) {
        setGestureHistory(prev => {
          const newHistory = [...prev, {
            gestures: poseData.gestures,
            timestamp: Date.now()
          }];
          return newHistory.slice(-60);
        });
      }
    }

    // Analyze personality
    const newPersonality = analyzePersonality(emotionData, poseData, personality);
    setPersonality(newPersonality);

    // Update current analysis
    setCurrentAnalysis({
      emotion: emotionData,
      pose: poseData,
      personality: newPersonality
    });

    // Update FPS
    frameCountRef.current++;
    const now = Date.now();
    if (now - lastFpsUpdateRef.current >= 1000) {
      setFps(frameCountRef.current);
      frameCountRef.current = 0;
      lastFpsUpdateRef.current = now;
    }
  }, [isActive, isPaused, enableEmotion, enablePose, showFaceBoxes, showPoseSkeleton, faceDetection, poseDetection, currentAnalysis, personality]);

  // Animation loop
  const runAnalysis = useCallback(() => {
    if (!isActive || isPaused) {
      animationRef.current = requestAnimationFrame(runAnalysis);
      return;
    }

    const video = videoRef.current;
    if (video) {
      processFrame(video);
    }

    animationRef.current = requestAnimationFrame(runAnalysis);
  }, [isActive, isPaused, processFrame]);

  // Start analysis
  const start = useCallback(async () => {
    if (!isInitialized) {
      await initialize();
    }
    setIsActive(true);
    setIsPaused(false);
  }, [isInitialized, initialize]);

  // Pause analysis
  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  // Resume analysis
  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  // Stop analysis
  const stop = useCallback(() => {
    setIsActive(false);
    setIsPaused(false);
    
    // Reset states
    setEmotionHistory([]);
    setGestureHistory([]);
    setPersonality(DEFAULT_PERSONALITY);
    faceDetection.reset();
    poseDetection.reset();
    setCurrentAnalysis({
      emotion: { emotion: 'neutral', intensities: { neutral: 100 } },
      pose: {
        posture: 'unknown',
        armPosition: 'unknown',
        headTilt: 'neutral',
        gestures: [],
        confidence: 0
      },
      personality: DEFAULT_PERSONALITY
    });
  }, [faceDetection, poseDetection]);

  // Run analysis when active
  useEffect(() => {
    if (isActive && !isPaused) {
      animationRef.current = requestAnimationFrame(runAnalysis);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, isPaused, runAnalysis]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    // State
    isActive,
    isPaused,
    isInitialized,
    isLoading,
    error,
    fps,
    
    // Analysis data
    currentAnalysis,
    emotion: currentAnalysis.emotion,
    pose: currentAnalysis.pose,
    personality,
    
    // History
    emotionHistory,
    gestureHistory,
    
    // Face detection state
    faceDetected: faceDetection.faceDetected,
    
    // Refs
    videoRef,
    canvasRef,
    
    // Methods
    initialize,
    start,
    pause,
    resume,
    stop
  };
};

export default useAnalysis;
