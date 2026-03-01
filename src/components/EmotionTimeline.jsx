import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EMOTION_COLORS, getEmotionConfig } from '../utils/faceDetection';

/**
 * EmotionTimeline Component
 * Displays emotion history as a visual timeline
 */
const EmotionTimeline = ({ 
  emotionHistory = [], 
  maxItems = 30,
  showLegend = true,
  showLabels = false
}) => {
  // Process emotion history for display
  const processedHistory = useMemo(() => {
    return emotionHistory.slice(-maxItems).map((item, index) => ({
      ...item,
      color: EMOTION_COLORS[item.emotion] || EMOTION_COLORS.neutral,
      config: getEmotionConfig(item.emotion),
      isLatest: index === emotionHistory.length - 1
    }));
  }, [emotionHistory, maxItems]);

  // Calculate emotion distribution
  const emotionDistribution = useMemo(() => {
    const counts = emotionHistory.reduce((acc, item) => {
      acc[item.emotion] = (acc[item.emotion] || 0) + 1;
      return acc;
    }, {});
    
    return Object.entries(counts)
      .map(([emotion, count]) => ({
        emotion,
        count,
        percentage: emotionHistory.length > 0 
          ? Math.round((count / emotionHistory.length) * 100) 
          : 0,
        color: EMOTION_COLORS[emotion] || EMOTION_COLORS.neutral,
        config: getEmotionConfig(emotion)
      }))
      .sort((a, b) => b.count - a.count);
  }, [emotionHistory]);

  // Animation variants
  const barVariants = {
    hidden: { height: 0 },
    visible: (i) => ({
      height: '100%',
      transition: {
        delay: i * 0.02,
        duration: 0.3,
        ease: 'easeOut'
      }
    })
  };

  return (
    <div className="emotion-timeline">
      <div className="emotion-header">
        <h3>Emotion Timeline</h3>
        {emotionHistory.length > 0 && (
          <span className="emotion-count">
            {emotionHistory.length} frames
          </span>
        )}
      </div>

      {/* Timeline visualization */}
      <div className="timeline-container">
        {processedHistory.length === 0 ? (
          <div className="no-data">
            <span>Waiting for emotion data...</span>
          </div>
        ) : (
          <div className="timeline-bars">
            <AnimatePresence mode="popLayout">
              {processedHistory.map((item, idx) => (
                <motion.div
                  key={item.timestamp || idx}
                  className="timeline-bar-wrapper"
                  custom={idx}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={barVariants}
                >
                  <div 
                    className={`timeline-bar ${item.isLatest ? 'latest' : ''}`}
                    style={{ 
                      background: item.color,
                      opacity: item.confidence / 100
                    }}
                    title={`${item.config.label}: ${item.confidence}%`}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Current emotion indicator */}
      {processedHistory.length > 0 && (
        <div className="current-emotion-indicator">
          {processedHistory[processedHistory.length - 1] && (
            <>
              <span 
                className="emotion-dot"
                style={{ background: processedHistory[processedHistory.length - 1].color }}
              />
              <span className="current-emotion-label">
                Current: {processedHistory[processedHistory.length - 1].config.label}
              </span>
            </>
          )}
        </div>
      )}

      {/* Emotion Distribution */}
      {emotionDistribution.length > 0 && (
        <div className="emotion-distribution">
          <h4>Distribution</h4>
          <div className="distribution-bars">
            {emotionDistribution.slice(0, 5).map((item) => (
              <div key={item.emotion} className="distribution-item">
                <div className="distribution-label">
                  <span 
                    className="distribution-dot"
                    style={{ background: item.color }}
                  />
                  <span>{item.config.label}</span>
                </div>
                <div className="distribution-bar-container">
                  <div 
                    className="distribution-bar"
                    style={{ 
                      width: `${item.percentage}%`,
                      background: item.color
                    }}
                  />
                </div>
                <span className="distribution-value">{item.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      {showLegend && (
        <div className="emotion-legend">
          {Object.entries(EMOTION_COLORS).map(([emotion, color]) => (
            <div key={emotion} className="legend-item">
              <span 
                className="legend-dot" 
                style={{ background: color }}
              />
              <span>{emotion}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmotionTimeline;
