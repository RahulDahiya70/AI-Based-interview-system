/**
 * Face Detection Utilities
 * Handles face detection configuration and emotion analysis
 */

// MediaPipe Face Detection configuration
export const faceDetectionConfig = {
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
  model: 'short',
  minDetectionConfidence: 0.5
};

/**
 * Analyze emotion from facial landmarks
 * Uses simplified metrics based on mouth and eye aspect ratios
 * @param {Array} landmarks - Facial landmarks from MediaPipe
 * @returns {Object} Emotion data with primary emotion and intensities
 */
export const analyzeEmotion = (landmarks) => {
  if (!landmarks || landmarks.length < 478) {
    return { emotion: 'neutral', intensities: { neutral: 100 } };
  }

  // Extract key facial regions
  const jaw = landmarks.slice(0, 17);
  const leftEye = landmarks.slice(33, 42);
  const rightEye = landmarks.slice(133, 142);
  const mouth = landmarks.slice(61, 76);
  const leftEyebrow = landmarks.slice(107, 122);
  const rightEyebrow = landmarks.slice(282, 297);

  // Calculate mouth aspect ratio for smile detection
  const mouthTop = mouth[14]?.y || 0;
  const mouthBottom = mouth[18]?.y || 0;
  const mouthLeft = mouth[0]?.x || 0;
  const mouthRight = mouth[32]?.x || 0;
  const mouthWidth = mouthRight - mouthLeft;
  const mouthHeight = mouthBottom - mouthTop;
  const mar = mouthHeight / (mouthWidth || 1);

  // Eye aspect ratios for surprise/wide eyes detection
  const leftEyeTop = leftEye[1]?.y || 0;
  const leftEyeBottom = leftEye[5]?.y || 0;
  const leftEyeWidth = (leftEye[3]?.x || 0) - (leftEye[0]?.x || 0);
  const leftEyeHeight = leftEyeBottom - leftEyeTop;
  const lear = leftEyeHeight / (leftEyeWidth || 1);

  const rightEyeTop = rightEye[1]?.y || 0;
  const rightEyeBottom = rightEye[5]?.y || 0;
  const rightEyeWidth = (rightEye[3]?.x || 0) - (rightEye[0]?.x || 0);
  const rightEyeHeight = rightEyeBottom - rightEyeTop;
  const rear = rightEyeHeight / (rightEyeWidth || 1);

  const avgEar = (lear + rear) / 2;

  // Eyebrow analysis for anger/sadness detection
  const leftEyebrowRaise = leftEyebrow[2]?.y - leftEye[1]?.y || 0;
  const rightEyebrowRaise = rightEyebrow[2]?.y - rightEye[1]?.y || 0;
  const eyebrowRaise = (leftEyebrowRaise + rightEyebrowRaise) / 2;

  // Lip corner analysis for smile detection
  const leftCorner = mouth[0];
  const rightCorner = mouth[16];
  const upperLip = mouth[13];
  const lowerLip = mouth[18];
  
  const cornerDiff = Math.abs((leftCorner?.y || 0) - (rightCorner?.y || 0));
  const lipCompression = (lowerLip?.y - upperLip?.y) / (mouthWidth || 1);

  // Determine primary emotion based on facial metrics
  let emotion = 'neutral';
  let intensities = {
    neutral: 60,
    happy: 10,
    surprised: 10,
    sad: 10,
    angry: 5,
    fearful: 3,
    disgusted: 2
  };

  // Happy: Wide smile (high mouth aspect ratio)
  if (mar > 0.35 && lipCompression > 0.3) {
    emotion = 'happy';
    const confidence = Math.min(95, 60 + (mar - 0.35) * 200);
    intensities = {
      neutral: Math.max(5, 100 - confidence - 10),
      happy: confidence,
      surprised: 3,
      sad: 2,
      angry: 1,
      fearful: 1,
      disgusted: Math.max(1, mar > 0.5 ? 5 : 2)
    };
  }
  // Surprised: Wide eyes and raised eyebrows
  else if (avgEar > 0.28 && eyebrowRaise > 0.02) {
    emotion = 'surprised';
    const confidence = Math.min(85, 50 + avgEar * 150);
    intensities = {
      neutral: Math.max(10, 100 - confidence - 8),
      happy: 5,
      surprised: confidence,
      sad: 3,
      angry: 2,
      fearful: Math.max(2, avgEar > 0.35 ? 8 : 2),
      disgusted: 2
    };
  }
  // Fearful: Wide eyes, compressed lips
  else if (avgEar > 0.25 && lipCompression < 0.2) {
    emotion = 'fearful';
    intensities = {
      neutral: 20,
      happy: 3,
      surprised: 15,
      sad: 15,
      angry: 5,
      fearful: 35,
      disgusted: 7
    };
  }
  // Sad: Low eyebrow raise, downturned mouth corners
  else if (eyebrowRaise < 0.015 && cornerDiff > 0.015) {
    emotion = 'sad';
    intensities = {
      neutral: 20,
      happy: 3,
      surprised: 5,
      sad: 50,
      angry: 8,
      fearful: 7,
      disgusted: 7
    };
  }
  // Angry: Low eyebrows, compressed lips
  else if (eyebrowRaise < 0.018 && lipCompression < 0.22) {
    emotion = 'angry';
    intensities = {
      neutral: 15,
      happy: 2,
      surprised: 3,
      sad: 8,
      angry: 55,
      fearful: 5,
      disgusted: 12
    };
  }
  // Disgusted: Asymmetric features, compressed expression
  else if (mar < 0.18 && cornerDiff > 0.02) {
    emotion = 'disgusted';
    intensities = {
      neutral: 15,
      happy: 2,
      surprised: 3,
      sad: 10,
      angry: 15,
      fearful: 5,
      disgusted: 50
    };
  }
  // Neutral: Default relaxed state
  else {
    emotion = 'neutral';
    intensities = {
      neutral: 70,
      happy: 12,
      surprised: 5,
      sad: 5,
      angry: 3,
      fearful: 2,
      disgusted: 3
    };
  }

  return { emotion, intensities };
};

/**
 * Draw face detection bounding box on canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Object} box - Bounding box from MediaPipe
 * @param {Object} canvas - Canvas element dimensions
 * @param {string} color - Stroke color (default: cyan)
 */
export const drawFaceBox = (ctx, box, canvas, color = '#06B6D4') => {
  if (!ctx || !box) return;

  const x = box.xCenter * canvas.width - (box.width * canvas.width) / 2;
  const y = box.yCenter * canvas.height - (box.height * canvas.height) / 2;
  const width = box.width * canvas.width;
  const height = box.height * canvas.height;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  // Add corner accents for professional look
  const cornerLength = Math.min(20, width * 0.2);
  ctx.lineWidth = 3;
  
  // Top-left corner
  ctx.beginPath();
  ctx.moveTo(x, y + cornerLength);
  ctx.lineTo(x, y);
  ctx.lineTo(x + cornerLength, y);
  ctx.stroke();

  // Top-right corner
  ctx.beginPath();
  ctx.moveTo(x + width - cornerLength, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, y + cornerLength);
  ctx.stroke();

  // Bottom-left corner
  ctx.beginPath();
  ctx.moveTo(x, y + height - cornerLength);
  ctx.lineTo(x, y + height);
  ctx.lineTo(x + cornerLength, y + height);
  ctx.stroke();

  // Bottom-right corner
  ctx.beginPath();
  ctx.moveTo(x + width - cornerLength, y + height);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x + width, y + height - cornerLength);
  ctx.stroke();
};

/**
 * Draw facial landmarks on canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Array} landmarks - Facial landmarks
 * @param {Object} canvas - Canvas dimensions
 */
export const drawFacialLandmarks = (ctx, landmarks, canvas) => {
  if (!ctx || !landmarks || landmarks.length === 0) return;

  ctx.fillStyle = '#06B6D4';
  
  // Draw key facial points
  const keyPoints = [1, 4, 7, 10, 13, 16, 33, 37, 40, 61, 64, 67, 70, 73, 76, 78, 82, 87, 93, 107, 132, 233, 293, 308, 317, 318, 356, 361, 397, 454, 610];
  
  keyPoints.forEach(index => {
    if (landmarks[index]) {
      const x = landmarks[index].x * canvas.width;
      const y = landmarks[index].y * canvas.height;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, 2 * Math.PI);
      ctx.fill();
    }
  });
};

/**
 * Calculate face detection confidence score
 * @param {Object} detection - Face detection result
 * @returns {number} Confidence score (0-100)
 */
export const getDetectionConfidence = (detection) => {
  if (!detection || !detection.boundingBox) return 0;
  const box = detection.boundingBox;
  // Combine detection confidence with face size (closer = more reliable)
  const sizeScore = Math.min(100, ((box.width || 0) + (box.height || 0)) * 50);
  return Math.round((detection.score || 0) * 50 + sizeScore * 0.5);
};

/**
 * Emotion color mapping for visualizations
 */
export const EMOTION_COLORS = {
  happy: '#10B981',
  surprised: '#F59E0B',
  neutral: '#94A3B8',
  sad: '#6366F1',
  angry: '#EF4444',
  fearful: '#8B5CF6',
  disgusted: '#84CC16'
};

/**
 * Get emotion display configuration
 * @param {string} emotion - Emotion key
 * @returns {Object} Display configuration
 */
export const getEmotionConfig = (emotion) => {
  const configs = {
    happy: { emoji: '😊', color: EMOTION_COLORS.happy, label: 'Happy' },
    surprised: { emoji: '😲', color: EMOTION_COLORS.surprised, label: 'Surprised' },
    neutral: { emoji: '😐', color: EMOTION_COLORS.neutral, label: 'Neutral' },
    sad: { emoji: '😢', color: EMOTION_COLORS.sad, label: 'Sad' },
    angry: { emoji: '😠', color: EMOTION_COLORS.angry, label: 'Angry' },
    fearful: { emoji: '😨', color: EMOTION_COLORS.fearful, label: 'Fearful' },
    disgusted: { emoji: '🤢', color: EMOTION_COLORS.disgusted, label: 'Disgusted' }
  };
  
  return configs[emotion] || configs.neutral;
};
