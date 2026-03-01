import { X, Monitor, Eye, Activity, Zap, Camera, FaceIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SettingsModal Component
 * Modal for configuring analysis settings
 */
const SettingsModal = ({ 
  isOpen = false, 
  onClose, 
  settings = {},
  onSettingsChange,
  onReset
}) => {
  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose?.();
    }
  };

  // Handle reset to defaults
  const handleReset = () => {
    onReset?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleBackdropClick}
        >
          <motion.div 
            className="modal-content glass"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="modal-header">
              <div className="modal-title">
                <h2>Settings</h2>
                <span className="modal-subtitle">Configure analysis options</span>
              </div>
              <button 
                className="btn btn-icon" 
                onClick={onClose}
                aria-label="Close settings"
              >
                <X size={18} />
              </button>
            </div>

            {/* Visual Overlays Section */}
            <div className="settings-section">
              <div className="settings-section-header">
                <Monitor size={18} />
                <h3>Visual Overlays</h3>
              </div>
              
              <div className="settings-group">
                <label className="setting-toggle">
                  <div className="setting-info">
                    <Eye size={16} />
                    <div className="setting-text">
                      <span>Show Face Boxes</span>
                      <small>Display detection bounding boxes</small>
                    </div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.showFaceBoxes ?? true}
                    onChange={(e) => onSettingsChange?.('showFaceBoxes', e.target.checked)}
                  />
                  <span className="toggle-slider" />
                </label>

                <label className="setting-toggle">
                  <div className="setting-info">
                    <Activity size={16} />
                    <div className="setting-text">
                      <span>Show Pose Skeleton</span>
                      <small>Display body keypoint connections</small>
                    </div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.showPoseSkeleton ?? false}
                    onChange={(e) => onSettingsChange?.('showPoseSkeleton', e.target.checked)}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>

            {/* Analysis Section */}
            <div className="settings-section">
              <div className="settings-section-header">
                <Zap size={18} />
                <h3>Analysis Features</h3>
              </div>
              
              <div className="settings-group">
                <label className="setting-toggle">
                  <div className="setting-info">
                    <FaceIcon size={16} />
                    <div className="setting-text">
                      <span>Emotion Detection</span>
                      <small>Analyze facial expressions</small>
                    </div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.enableEmotion ?? true}
                    onChange={(e) => onSettingsChange?.('enableEmotion', e.target.checked)}
                  />
                  <span className="toggle-slider" />
                </label>

                <label className="setting-toggle">
                  <div className="setting-info">
                    <Activity size={16} />
                    <div className="setting-text">
                      <span>Pose Detection</span>
                      <small>Analyze body language</small>
                    </div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.enablePose ?? true}
                    onChange={(e) => onSettingsChange?.('enablePose', e.target.checked)}
                  />
                  <span className="toggle-slider" />
                </label>
              </div>
            </div>

            {/* Performance Section */}
            <div className="settings-section">
              <div className="settings-section-header">
                <Zap size={18} />
                <h3>Performance</h3>
              </div>
              
              <div className="settings-group">
                <div className="setting-info">
                  <div className="setting-text">
                    <span>Detection Quality</span>
                    <small>Higher quality uses more resources</small>
                  </div>
                </div>
                <div className="quality-options">
                  <button 
                    className={`quality-btn ${settings.quality === 'low' ? 'active' : ''}`}
                    onClick={() => onSettingsChange?.('quality', 'low')}
                  >
                    Low
                  </button>
                  <button 
                    className={`quality-btn ${settings.quality === 'medium' || !settings.quality ? 'active' : ''}`}
                    onClick={() => onSettingsChange?.('quality', 'medium')}
                  >
                    Medium
                  </button>
                  <button 
                    className={`quality-btn ${settings.quality === 'high' ? 'active' : ''}`}
                    onClick={() => onSettingsChange?.('quality', 'high')}
                  >
                    High
                  </button>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={handleReset}
              >
                Reset to Defaults
              </button>
              <button 
                className="btn btn-primary" 
                onClick={onClose}
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Default settings
export const DEFAULT_SETTINGS = {
  showFaceBoxes: true,
  showPoseSkeleton: false,
  enableEmotion: true,
  enablePose: true,
  quality: 'medium'
};

export default SettingsModal;
