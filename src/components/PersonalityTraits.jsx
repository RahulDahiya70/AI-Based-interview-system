import { User, Brain, Smile, CheckCircle, Hand, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion } from 'framer-motion';
import { TRAIT_LABELS, getTraitColor } from '../utils/personalityAnalysis';

/**
 * PersonalityTraits Component
 * Displays personality analysis results with animated progress bars
 */
const PersonalityTraits = ({ traits, showDescriptions = false }) => {
  const traitIcons = {
    confidence: User,
    openness: Brain,
    friendliness: Smile,
    professionalism: CheckCircle,
    engagement: Hand
  };

  const traitColors = {
    confidence: { low: '#EF4444', medium: '#F59E0B', high: '#10B981' },
    openness: { low: '#EF4444', medium: '#06B6D4', high: '#10B981' },
    friendliness: { low: '#EF4444', medium: '#F59E0B', high: '#10B981' },
    professionalism: { low: '#EF4444', medium: '#F59E0B', high: '#10B981' },
    engagement: { low: '#EF4444', medium: '#06B6D4', high: '#10B981' }
  };

  // Get color based on trait value
  const getColor = (trait, value) => {
    if (value >= 70) return traitColors[trait]?.high || '#10B981';
    if (value >= 40) return traitColors[trait]?.medium || '#06B6D4';
    return traitColors[trait]?.low || '#EF4444';
  };

  // Get trend icon based on value
  const getTrend = (trait, value) => {
    if (value >= 70) return TrendingUp;
    if (value >= 40) return Minus;
    return TrendingDown;
  };

  // Animation variants for staggered entrance
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <div className="personality-traits">
      <div className="traits-header">
        <h3>Personality Analysis</h3>
        <span className="traits-subtitle">Real-time assessment</span>
      </div>
      
      <motion.div 
        className="traits-grid"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {Object.entries(traits).map(([trait, value]) => {
          const Icon = traitIcons[trait] || User;
          const TrendIcon = getTrend(trait, value);
          const color = getColor(trait, value);
          const label = TRAIT_LABELS[trait] || trait;

          return (
            <motion.div 
              key={trait}
              className="trait-item"
              variants={itemVariants}
            >
              <div className="trait-header">
                <div className="trait-icon" style={{ background: `${color}20`, color }}>
                  <Icon size={16} />
                </div>
                <span className="trait-label">{label}</span>
                <div className="trait-value-container">
                  <TrendIcon size={12} style={{ color }} />
                  <span className="trait-value" style={{ color }}>
                    {Math.round(value)}%
                  </span>
                </div>
              </div>
              
              <div className="trait-bar-container">
                <div className="trait-bar-bg">
                  <motion.div 
                    className="trait-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${value}%` }}
                    transition={{ 
                      duration: 0.5, 
                      ease: 'easeOut',
                      delay: 0.1
                    }}
                    style={{ background: color }}
                  />
                </div>
                {/* Marker lines */}
                <div className="trait-markers">
                  <span className="marker" style={{ left: '40%' }} />
                  <span className="marker" style={{ left: '70%' }} />
                </div>
              </div>

              {showDescriptions && (
                <p className="trait-description">
                  {getTraitDescription(trait, value)}
                </p>
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

// Helper function for trait descriptions
const getTraitDescription = (trait, value) => {
  const descriptions = {
    confidence: {
      high: 'High confidence detected',
      medium: 'Moderate confidence',
      low: 'Building confidence'
    },
    openness: {
      high: 'Very open and receptive',
      medium: 'Moderate openness',
      low: 'Reserved approach'
    },
    friendliness: {
      high: 'Very warm and approachable',
      medium: 'Pleasant demeanor',
      low: 'Professional distance'
    },
    professionalism: {
      high: 'Highly professional',
      medium: 'Appropriate conduct',
      low: 'Casual style'
    },
    engagement: {
      high: 'Highly engaged',
      medium: 'Moderately engaged',
      low: 'Less engaged'
    }
  };

  if (value >= 70) return descriptions[trait]?.high;
  if (value >= 40) return descriptions[trait]?.medium;
  return descriptions[trait]?.low;
};

export default PersonalityTraits;
