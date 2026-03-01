import { Hand, XCircle, User, ArrowRight, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GESTURE_CONFIG } from '../utils/poseDetection';

/**
 * GestureDisplay Component
 * Shows real-time detected gestures with visual indicators
 */
const GestureDisplay = ({ 
  gestures = [], 
  pose = {},
  showDescriptions = false 
}) => {
  // Get gesture config or default
  const getGestureConfig = (gesture) => {
    return GESTURE_CONFIG[gesture] || {
      icon: '✋',
      label: gesture,
      color: '#06B6D4',
      description: 'Detected gesture'
    };
  };

  // Combine detected gestures with pose arm position
  const displayGestures = [...gestures];
  
  // Add crossed arms if detected in pose but not in gestures
  if (pose.armPosition === 'crossed' && !displayGestures.includes('crossed_arms')) {
    displayGestures.push('crossed_arms');
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const badgeVariants = {
    hidden: { scale: 0, opacity: 0 },
    visible: { 
      scale: 1, 
      opacity: 1,
      transition: { type: 'spring', stiffness: 500, damping: 30 }
    },
    exit: { 
      scale: 0, 
      opacity: 0,
      transition: { duration: 0.2 }
    }
  };

  return (
    <div className="gesture-display">
      <div className="gesture-header">
        <h3>Detected Gestures</h3>
        <span className="gesture-count">
          {displayGestures.length > 0 ? `${displayGestures.length} active` : 'None'}
        </span>
      </div>

      <motion.div 
        className="gestures-list"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence mode="popLayout">
          {displayGestures.length === 0 ? (
            <motion.div 
              className="no-gestures"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Hand size={24} className="no-gestures-icon" />
              <p>No specific gestures detected</p>
              <span>Maintain natural posture</span>
            </motion.div>
          ) : (
            displayGestures.map((gesture, idx) => {
              const config = getGestureConfig(gesture);
              
              return (
                <motion.div
                  key={`${gesture}-${idx}`}
                  className="gesture-badge"
                  variants={badgeVariants}
                  exit="exit"
                  layout
                  style={{ 
                    borderColor: config.color,
                    background: `${config.color}15`
                  }}
                >
                  <div 
                    className="gesture-icon"
                    style={{ color: config.color }}
                  >
                    {gesture === 'crossed_arms' && <XCircle size={16} />}
                    {gesture === 'leaning_in' && <ArrowRight size={16} />}
                    {gesture === 'hand_raised' && <Hand size={16} />}
                    {gesture === 'hand_gesturing' && <MessageCircle size={16} />}
                    {gesture === 'nodding' && <User size={16} />}
                    {!['crossed_arms', 'leaning_in', 'hand_raised', 'hand_gesturing', 'nodding'].includes(gesture) && (
                      <Hand size={16} />
                    )}
                  </div>
                  
                  <div className="gesture-content">
                    <span 
                      className="gesture-label"
                      style={{ color: config.color }}
                    >
                      {config.label}
                    </span>
                    {showDescriptions && (
                      <span className="gesture-description">
                        {config.description}
                      </span>
                    )}
                  </div>

                  <motion.span 
                    className="gesture-indicator"
                    style={{ background: config.color }}
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </motion.div>

      {/* Pose Summary */}
      {(pose.posture || pose.armPosition || pose.headTilt) && (
        <div className="pose-summary">
          <h4>Pose Summary</h4>
          <div className="pose-items">
            {pose.posture && pose.posture !== 'unknown' && (
              <div className="pose-item">
                <span className="pose-label">Posture</span>
                <span className="pose-value">{formatPosture(pose.posture)}</span>
              </div>
            )}
            {pose.armPosition && pose.armPosition !== 'unknown' && (
              <div className="pose-item">
                <span className="pose-label">Arms</span>
                <span className="pose-value">{formatArmPosition(pose.armPosition)}</span>
              </div>
            )}
            {pose.headTilt && pose.headTilt !== 'neutral' && (
              <div className="pose-item">
                <span className="pose-label">Head</span>
                <span className="pose-value capitalize">{pose.headTilt}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Format posture for display
const formatPosture = (posture) => {
  const labels = {
    standing: 'Standing',
    sitting: 'Sitting',
    leaning_forward: 'Leaning In'
  };
  return labels[posture] || posture;
};

// Format arm position for display
const formatArmPosition = (armPosition) => {
  const labels = {
    open: 'Open',
    crossed: 'Crossed',
    partially_crossed: 'Partially Crossed',
    raised: 'Raised'
  };
  return labels[armPosition] || armPosition;
};

export default GestureDisplay;
