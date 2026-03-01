import { Play, Pause, Square, Settings, Camera, Brain, Maximize2, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * ControlPanel Component
 * Main controls for starting, pausing, and stopping the analysis
 */
const ControlPanel = ({ 
  isActive = false, 
  isPaused = false,
  onStart, 
  onPause, 
  onResume,
  onStop,
  settings = {},
  onSettingsChange,
  onOpenSettings,
  disabled = false
}) => {
  // Handle play/pause button click
  const handlePlayPause = () => {
    if (!isActive) {
      onStart?.();
    } else if (isPaused) {
      onResume?.();
    } else {
      onPause?.();
    }
  };

  return (
    <div className="control-panel">
      {/* Main Control Buttons */}
      <div className="control-buttons">
        {/* Start/Resume Button */}
        <motion.button
          className={`btn btn-primary ${isActive && !isPaused ? 'active' : ''}`}
          onClick={handlePlayPause}
          disabled={disabled}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          {isActive && !isPaused ? (
            <>
              <Pause size={18} />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play size={18} />
              <span>{isPaused ? 'Resume' : 'Start Analysis'}</span>
            </>
          )}
        </motion.button>

        {/* Stop Button - Only show when active */}
        {isActive && (
          <motion.button
            className="btn btn-icon btn-stop"
            onClick={onStop}
            disabled={disabled}
            title="Stop Analysis"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <Square size={18} />
          </motion.button>
        )}

        {/* Divider */}
        <div className="control-divider" />

        {/* Toggle Face Boxes */}
        <motion.button
          className={`btn btn-icon ${settings.showFaceBoxes ? 'active' : ''}`}
          onClick={() => onSettingsChange?.('showFaceBoxes', !settings.showFaceBoxes)}
          title={settings.showFaceBoxes ? 'Hide Face Boxes' : 'Show Face Boxes'}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Maximize2 size={18} />
        </motion.button>

        {/* Toggle Pose Skeleton */}
        <motion.button
          className={`btn btn-icon ${settings.showPoseSkeleton ? 'active' : ''}`}
          onClick={() => onSettingsChange?.('showPoseSkeleton', !settings.showPoseSkeleton)}
          title={settings.showPoseSkeleton ? 'Hide Pose Skeleton' : 'Show Pose Skeleton'}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <RefreshCw size={18} />
        </motion.button>

        {/* Settings Button */}
        <motion.button
          className="btn btn-icon"
          onClick={onOpenSettings}
          title="Open Settings"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Settings size={18} />
        </motion.button>
      </div>

      {/* Status Info */}
      <div className="control-info">
        <div className="info-item">
          <Camera size={14} />
          <span>Camera</span>
          <span className={`status-dot ${isActive ? 'active' : 'inactive'}`} />
        </div>
        <div className="info-item">
          <Brain size={14} />
          <span>AI Analysis</span>
          <span className={`status-dot ${isActive ? 'active' : 'inactive'}`} />
        </div>
        <div className="info-item">
          <span className="status-text">
            {isActive ? (isPaused ? 'Paused' : 'Running') : 'Ready'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
