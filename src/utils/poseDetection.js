/**
 * Pose Detection Utilities
 * Handles body pose detection configuration and gesture analysis
 */

// MediaPipe Pose configuration
export const poseDetectionConfig = {
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
  modelComplexity: 1,
  smoothLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
};

// Key body landmarks for pose analysis
export const POSE_LANDMARKS = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  MOUTH_LEFT: 9,
  MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_PINKY: 17,
  RIGHT_PINKY: 18,
  LEFT_INDEX: 19,
  RIGHT_INDEX: 20,
  LEFT_THUMB: 21,
  RIGHT_THUMB: 22,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
  LEFT_HEEL: 29,
  RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31,
  RIGHT_FOOT_INDEX: 32
};

// Skeleton connections for drawing
export const POSE_CONNECTIONS = [
  // Face
  [0, 1], [0, 2], [2, 3], [1, 4], [4, 5], [5, 6],
  // Upper body
  [11, 12], // Shoulders
  [11, 13], [13, 15], // Left arm
  [12, 14], [14, 16], // Right arm
  [11, 23], [12, 24], // Torso
  // Lower body
  [23, 24], // Hips
  [23, 25], [25, 27], // Left leg
  [24, 26], [26, 28], // Right leg
  [27, 29], [29, 31], // Left foot
  [28, 30], [30, 32]  // Right foot
];

/**
 * Analyze pose from body landmarks
 * @param {Array} landmarks - Body landmarks from MediaPipe
 * @param {Object} previousPose - Previous pose state for gesture detection
 * @returns {Object} Pose analysis data
 */
export const analyzePose = (landmarks, previousPose = {}) => {
  if (!landmarks || landmarks.length < 33) {
    return {
      posture: 'unknown',
      armPosition: 'unknown',
      headTilt: 'neutral',
      headNod: 'none',
      gestures: [],
      confidence: 0
    };
  }

  const nose = landmarks[POSE_LANDMARKS.NOSE];
  const leftShoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
  const rightShoulder = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
  const leftElbow = landmarks[POSE_LANDMARKS.LEFT_ELBOW];
  const rightElbow = landmarks[POSE_LANDMARKS.RIGHT_ELBOW];
  const leftWrist = landmarks[POSE_LANDMARKS.LEFT_WRIST];
  const rightWrist = landmarks[POSE_LANDMARKS.RIGHT_WRIST];
  const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
  const rightHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];
  const leftKnee = landmarks[POSE_LANDMARKS.LEFT_KNEE];
  const rightKnee = landmarks[POSE_LANDMARKS.RIGHT_KNEE];

  // Calculate posture (shoulder-hip alignment)
  const shoulderMidY = (leftShoulder?.y + rightShoulder?.y) / 2;
  const hipMidY = (leftHip?.y + rightHip?.y) / 2;
  const shoulderHipDiff = hipMidY - shoulderMidY;
  
  let posture = 'sitting';
  if (shoulderHipDiff > 0.18) {
    posture = 'leaning_forward';
  } else if (shoulderHipDiff < 0.08) {
    posture = 'standing';
  }

  // Detect arm positions
  const leftArmExtended = Math.abs(leftWrist?.x - leftShoulder?.x) > 0.2;
  const rightArmExtended = Math.abs(rightWrist?.x - rightShoulder?.x) > 0.2;
  
  // Check for crossed arms (wrists near opposite shoulder line)
  const leftWristNearRight = Math.abs(leftWrist?.y - rightShoulder?.y) < 0.15;
  const rightWristNearLeft = Math.abs(rightWrist?.y - leftShoulder?.y) < 0.15;
  
  const leftArmCrossed = leftWristNearRight || Math.abs(leftWrist?.x - rightShoulder?.x) < 0.12;
  const rightArmCrossed = rightWristNearLeft || Math.abs(rightWrist?.x - leftShoulder?.x) < 0.12;
  
  let armPosition = 'open';
  if (leftArmCrossed && rightArmCrossed) {
    armPosition = 'crossed';
  } else if (leftArmCrossed || rightArmCrossed) {
    armPosition = 'partially_crossed';
  }

  // Head tilt detection (nose position relative to shoulders)
  const shoulderCenterX = (leftShoulder?.x + rightShoulder?.x) / 2;
  const headOffset = nose?.x - shoulderCenterX;
  let headTilt = 'neutral';
  if (headOffset < -0.08) {
    headTilt = 'left';
  } else if (headOffset > 0.08) {
    headTilt = 'right';
  }

  // Head nod detection (compare with previous position)
  let headNod = 'none';
  if (previousPose?.noseY !== undefined && nose?.y !== undefined) {
    const nodThreshold = 0.015;
    const diff = nose.y - previousPose.noseY;
    if (diff < -nodThreshold) {
      headNod = 'nodding_up';
    } else if (diff > nodThreshold) {
      headNod = 'nodding_down';
    }
  }

  // Detect hand gestures
  const gestures = [];
  
  // Check if hands are raised
  const leftHandRaised = leftWrist?.y < leftShoulder?.y - 0.1;
  const rightHandRaised = rightWrist?.y < rightShoulder?.y - 0.1;
  
  if (leftHandRaised || rightHandRaised) {
    gestures.push('hand_raised');
  }

  // Check for gesturing (rapid wrist movement)
  if (previousPose?.leftWristY !== undefined) {
    const leftGestureSpeed = Math.abs(leftWrist?.y - previousPose.leftWristY);
    const rightGestureSpeed = Math.abs(rightWrist?.y - previousPose.rightWristY);
    
    if (leftGestureSpeed > 0.03 || rightGestureSpeed > 0.03) {
      gestures.push('hand_gesturing');
    }
  }

  // Crossed arms
  if (armPosition === 'crossed') {
    gestures.push('crossed_arms');
  }

  // Leaning
  if (posture === 'leaning_forward') {
    gestures.push('leaning_in');
  }

  // Nodding
  if (headNod === 'nodding_up' || headNod === 'nodding_down') {
    gestures.push('nodding');
  }

  // Calculate overall pose confidence based on landmark visibility
  const visibleLandmarks = landmarks.filter(l => l && l.visibility > 0.5).length;
  const confidence = Math.round((visibleLandmarks / 33) * 100);

  return {
    posture,
    armPosition,
    headTilt,
    headNod,
    gestures: [...new Set(gestures)], // Remove duplicates
    confidence,
    // Store current positions for next frame comparison
    noseY: nose?.y,
    leftWristY: leftWrist?.y,
    rightWristY: rightWrist?.y,
    shoulderCenterX
  };
};

/**
 * Calculate distance between two landmarks
 * @param {Object} point1 - First landmark
 * @param {Object} point2 - Second landmark
 * @returns {number} Distance
 */
export const calculateLandmarkDistance = (point1, point2) => {
  if (!point1 || !point2) return 0;
  return Math.sqrt(
    Math.pow(point1.x - point2.x, 2) + 
    Math.pow(point1.y - point2.y, 2)
  );
};

/**
 * Draw pose skeleton on canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Array} landmarks - Body landmarks
 * @param {Object} canvas - Canvas dimensions
 * @param {string} color - Line color
 */
export const drawPoseSkeleton = (ctx, landmarks, canvas, color = '#06B6D4') => {
  if (!ctx || !landmarks || landmarks.length === 0) return;

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  // Draw connections
  POSE_CONNECTIONS.forEach(([i, j]) => {
    if (landmarks[i] && landmarks[j]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[i].x * canvas.width, landmarks[i].y * canvas.height);
      ctx.lineTo(landmarks[j].x * canvas.width, landmarks[j].y * canvas.height);
      ctx.stroke();
    }
  });

  // Draw keypoints
  const keyPointIndices = [
    POSE_LANDMARKS.NOSE,
    POSE_LANDMARKS.LEFT_SHOULDER,
    POSE_LANDMARKS.RIGHT_SHOULDER,
    POSE_LANDMARKS.LEFT_ELBOW,
    POSE_LANDMARKS.RIGHT_ELBOW,
    POSE_LANDMARKS.LEFT_WRIST,
    POSE_LANDMARKS.RIGHT_WRIST,
    POSE_LANDMARKS.LEFT_HIP,
    POSE_LANDMARKS.RIGHT_HIP
  ];

  keyPointIndices.forEach(index => {
    if (landmarks[index]) {
      const x = landmarks[index].x * canvas.width;
      const y = landmarks[index].y * canvas.height;
      
      // Draw outer circle
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(6, 182, 212, 0.3)';
      ctx.fill();
      
      // Draw inner point
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    }
  });
};

/**
 * Gesture configuration for display
 */
export const GESTURE_CONFIG = {
  crossed_arms: {
    icon: '✋',
    label: 'Arms Crossed',
    color: '#F59E0B',
    description: 'Defensive or closed body language'
  },
  leaning_in: {
    icon: ' Forward',
    label: 'Leaning In',
    color: '#10B981',
    description: 'Engaged and interested'
  },
  hand_raised: {
    icon: '✋',
    label: 'Hand Raised',
    color: '#06B6D4',
    description: 'Wants to speak or emphasize'
  },
  hand_gesturing: {
    icon: '👋',
    label: 'Gesturing',
    color: '#06B6D4',
    description: 'Expressive communication'
  },
  nodding: {
    icon: '👍',
    label: 'Nodding',
    color: '#10B981',
    description: 'Agreement or understanding'
  },
  nodding_up: {
    icon: '👍',
    label: 'Nodding Up',
    color: '#10B981',
    description: 'Thinking or considering'
  },
  nodding_down: {
    icon: '👇',
    label: 'Nodding Down',
    color: '#10B981',
    description: 'Agreement or acknowledgment'
  }
};

/**
 * Get posture label
 * @param {string} posture - Posture key
 * @returns {string} Display label
 */
export const getPostureLabel = (posture) => {
  const labels = {
    standing: 'Standing',
    sitting: 'Sitting',
    leaning_forward: 'Leaning Forward',
    unknown: 'Unknown'
  };
  return labels[posture] || 'Unknown';
};

/**
 * Get arm position label
 * @param {string} armPosition - Arm position key
 * @returns {string} Display label
 */
export const getArmPositionLabel = (armPosition) => {
  const labels = {
    open: 'Open',
    crossed: 'Crossed',
    partially_crossed: 'Partially Crossed',
    raised: 'Raised',
    unknown: 'Unknown'
  };
  return labels[armPosition] || 'Unknown';
};
