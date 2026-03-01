/**
 * Personality Analysis Utilities
 * Handles personality trait prediction based on facial expressions and body language
 */

// Default personality traits
export const DEFAULT_PERSONALITY = {
  confidence: 50,
  openness: 50,
  friendliness: 50,
  professionalism: 50,
  engagement: 50
};

/**
 * Analyze personality based on emotion and pose data
 * @param {Object} emotion - Emotion analysis result
 * @param {Object} pose - Pose analysis result
 * @param {Object} previousAnalysis - Previous personality state
 * @returns {Object} Updated personality traits
 */
export const analyzePersonality = (emotion, pose, previousAnalysis = {}) => {
  const prev = { ...DEFAULT_PERSONALITY, ...previousAnalysis };
  
  let {
    confidence,
    openness,
    friendliness,
    professionalism,
    engagement
  } = prev;

  // Emotion-based adjustments
  const emotionEffect = emotion?.emotion || 'neutral';
  const emotionIntensity = emotion?.intensities?.[emotionEffect] || 50;

  switch (emotionEffect) {
    case 'happy':
      // Happy expressions indicate friendliness and engagement
      friendliness = Math.min(100, friendliness + (emotionIntensity / 50));
      openness = Math.min(100, openness + (emotionIntensity / 100));
      engagement = Math.min(100, engagement + (emotionIntensity / 75));
      break;
      
    case 'surprised':
      // Surprise can indicate interest or alertness
      engagement = Math.min(100, engagement + (emotionIntensity / 75));
      confidence = Math.min(100, confidence + (emotionIntensity / 100));
      break;
      
    case 'neutral':
      // Neutral is generally professional
      professionalism = Math.min(100, professionalism + 0.5);
      break;
      
    case 'sad':
      // Sadness may indicate low engagement
      engagement = Math.max(0, engagement - 1);
      friendliness = Math.max(0, friendliness - 0.5);
      break;
      
    case 'angry':
      // Anger can indicate low professionalism or high confidence
      confidence = Math.min(100, confidence + 0.5);
      professionalism = Math.max(0, professionalism - 1);
      friendliness = Math.max(0, friendliness - 1);
      break;
      
    case 'fearful':
      // Fear may indicate low confidence
      confidence = Math.max(0, confidence - 1);
      engagement = Math.max(0, engagement - 0.5);
      break;
      
    case 'disgusted':
      // Disgust indicates negative feelings
      friendliness = Math.max(0, friendliness - 1);
      professionalism = Math.max(0, professionalism - 0.5);
      break;
      
    default:
      break;
  }

  // Pose-based adjustments
  const posture = pose?.posture || 'sitting';
  const armPosition = pose?.armPosition || 'open';
  const gestures = pose?.gestures || [];

  switch (posture) {
    case 'standing':
      // Standing with good posture indicates confidence and professionalism
      confidence = Math.min(100, confidence + 1);
      professionalism = Math.min(100, professionalism + 1);
      break;
      
    case 'sitting':
      // Good sitting posture is professional
      professionalism = Math.min(100, professionalism + 0.5);
      break;
      
    case 'leaning_forward':
      // Leaning forward indicates engagement and interest
      engagement = Math.min(100, engagement + 2);
      friendliness = Math.min(100, friendliness + 1);
      professionalism = Math.min(100, professionalism + 0.5);
      break;
      
    default:
      break;
  }

  switch (armPosition) {
    case 'open':
      // Open arms indicate openness and friendliness
      openness = Math.min(100, openness + 1);
      friendliness = Math.min(100, friendliness + 1);
      confidence = Math.min(100, confidence + 0.5);
      break;
      
    case 'crossed':
      // Crossed arms may indicate defensiveness or closed mindset
      openness = Math.max(0, openness - 1);
      friendliness = Math.max(0, friendliness - 2);
      confidence = Math.max(0, confidence - 1);
      break;
      
    case 'partially_crossed':
      // Slightly crossed arms
      friendliness = Math.max(0, friendliness - 0.5);
      break;
      
    default:
      break;
  }

  // Gesture-based adjustments
  if (gestures.includes('hand_raised') || gestures.includes('hand_gesturing')) {
    // Hand gestures indicate expressiveness and engagement
    openness = Math.min(100, openness + 1);
    engagement = Math.min(100, engagement + 1);
  }

  if (gestures.includes('nodding')) {
    // Nodding indicates agreement and engagement
    engagement = Math.min(100, engagement + 1);
    friendliness = Math.min(100, friendliness + 0.5);
  }

  // Apply smoothing to prevent sudden changes
  const smoothingFactor = 0.85;
  
  confidence = Math.round(prev.confidence * smoothingFactor + confidence * (1 - smoothingFactor));
  openness = Math.round(prev.openness * smoothingFactor + openness * (1 - smoothingFactor));
  friendliness = Math.round(prev.friendliness * smoothingFactor + friendliness * (1 - smoothingFactor));
  professionalism = Math.round(prev.professionalism * smoothingFactor + professionalism * (1 - smoothingFactor));
  engagement = Math.round(prev.engagement * smoothingFactor + engagement * (1 - smoothingFactor));

  // Ensure values stay within bounds
  return {
    confidence: Math.max(0, Math.min(100, confidence)),
    openness: Math.max(0, Math.min(100, openness)),
    friendliness: Math.max(0, Math.min(100, friendliness)),
    professionalism: Math.max(0, Math.min(100, professionalism)),
    engagement: Math.max(0, Math.min(100, engagement))
  };
};

/**
 * Get overall personality score
 * @param {Object} personality - Personality traits
 * @returns {number} Overall score (0-100)
 */
export const getOverallScore = (personality) => {
  const traits = Object.values(personality);
  if (traits.length === 0) return 0;
  
  const sum = traits.reduce((acc, val) => acc + val, 0);
  return Math.round(sum / traits.length);
};

/**
 * Get trait color based on value
 * @param {number} value - Trait value (0-100)
 * @returns {string} CSS color variable
 */
export const getTraitColor = (value) => {
  if (value >= 70) return 'var(--color-success)';
  if (value >= 40) return 'var(--color-accent)';
  return 'var(--color-warning)';
};

/**
 * Get trait description based on value range
 * @param {string} trait - Trait name
 * @param {number} value - Trait value (0-100)
 * @returns {string} Description
 */
export const getTraitDescription = (trait, value) => {
  const descriptions = {
    confidence: {
      high: 'High confidence - Appears self-assured and authoritative',
      medium: 'Moderate confidence - Shows reasonable self-assurance',
      low: 'Low confidence - May appear uncertain or nervous'
    },
    openness: {
      high: 'High openness - Appears receptive to new ideas',
      medium: 'Moderate openness - Balanced and adaptable',
      low: 'Low openness - May seem rigid or cautious'
    },
    friendliness: {
      high: 'High friendliness - Warm and approachable',
      medium: 'Moderate friendliness - Pleasant and professional',
      low: 'Low friendliness - May appear distant or formal'
    },
    professionalism: {
      high: 'High professionalism - Polished and business-like',
      medium: 'Moderate professionalism - Appropriate conduct',
      low: 'Low professionalism - Casual or informal demeanor'
    },
    engagement: {
      high: 'High engagement - Attentive and interested',
      medium: 'Moderate engagement - Partially focused',
      low: 'Low engagement - Appears distracted or disengaged'
    }
  };

  const traitDesc = descriptions[trait];
  if (!traitDesc) return '';
  
  if (value >= 70) return traitDesc.high;
  if (value >= 40) return traitDesc.medium;
  return traitDesc.low;
};

/**
 * Get trait icon component mapping
 */
export const TRAIT_ICONS = {
  confidence: 'User',
  openness: 'Brain',
  friendliness: 'Smile',
  professionalism: 'CheckCircle',
  engagement: 'Hand'
};

/**
 * Get trait display label
 */
export const TRAIT_LABELS = {
  confidence: 'Confidence',
  openness: 'Openness',
  friendliness: 'Friendliness',
  professionalism: 'Professionalism',
  engagement: 'Engagement'
};

/**
 * Calculate interview success prediction
 * @param {Object} personality - Personality traits
 * @returns {Object} Prediction data
 */
export const predictInterviewSuccess = (personality) => {
  const score = getOverallScore(personality);
  
  let prediction = 'neutral';
  let recommendation = '';
  
  if (score >= 75) {
    prediction = 'excellent';
    recommendation = 'Great presentation! Your body language and expressions are very positive.';
  } else if (score >= 60) {
    prediction = 'good';
    recommendation = 'Good presentation. Consider improving your engagement level.';
  } else if (score >= 45) {
    prediction = 'average';
    recommendation = 'Average presentation. Try to show more confidence and friendliness.';
  } else if (score >= 30) {
    prediction = 'below_average';
    recommendation = 'Consider improving your body language. Try to relax and show more engagement.';
  } else {
    prediction = 'needs_improvement';
    recommendation = 'Your presentation needs work. Focus on maintaining eye contact and positive expressions.';
  }

  return {
    score,
    prediction,
    recommendation,
    strengths: Object.entries(personality)
      .filter(([_, value]) => value >= 60)
      .map(([trait]) => TRAIT_LABELS[trait]),
    improvements: Object.entries(personality)
      .filter(([_, value]) => value < 40)
      .map(([trait]) => TRAIT_LABELS[trait])
  };
};

/**
 * Generate session summary
 * @param {Object} personality - Final personality traits
 * @param {Array} emotionHistory - Emotion history
 * @param {Array} gestureHistory - Gesture history
 * @returns {Object} Session summary
 */
export const generateSessionSummary = (personality, emotionHistory = [], gestureHistory = []) => {
  // Calculate emotion distribution
  const emotionCounts = emotionHistory.reduce((acc, item) => {
    acc[item.emotion] = (acc[item.emotion] || 0) + 1;
    return acc;
  }, {});
  
  const totalEmotions = emotionHistory.length || 1;
  const emotionDistribution = Object.entries(emotionCounts).map(([emotion, count]) => ({
    emotion,
    percentage: Math.round((count / totalEmotions) * 100)
  }));

  // Get most common emotion
  const mostCommonEmotion = emotionDistribution.sort((a, b) => b.percentage - a.percentage)[0]?.emotion || 'neutral';

  // Get gesture frequency
  const gestureCounts = gestureHistory.reduce((acc, item) => {
    if (Array.isArray(item)) {
      item.forEach(g => {
        acc[g] = (acc[g] || 0) + 1;
      });
    }
    return acc;
  }, {});
  
  const gestureFrequency = Object.entries(gestureCounts)
    .map(([gesture, count]) => ({ gesture, count }))
    .sort((a, b) => b.count - a.count);

  const prediction = predictInterviewSuccess(personality);

  return {
    personality,
    emotionDistribution,
    mostCommonEmotion,
    gestureFrequency,
    prediction,
    duration: emotionHistory.length * 2, // Approximate seconds
    totalAnalyses: emotionHistory.length
  };
};
