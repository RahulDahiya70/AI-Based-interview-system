import { useState, useEffect } from 'react';
import { 
  Wifi, 
  Timer, 
  Gauge, 
  Eye, 
  Smile,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * StatusBar Component
 * Displays real-time status information about the analysis session
 */
const StatusBar = ({ 
  isActive = false, 
  isPaused = false, 
  fps = 0, 
  emotion = 'neutral', 
  faceDetected = false,
  sessionDuration = 0 
}) => {
  const [time, setTime] = useState(0);

  // Update session time
  useEffect(() => {
    let interval;
    
    if (isActive && !isPaused) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isActive, isPaused]);

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get status indicator class
  const getStatusClass = () => {
    if (!isActive) return 'inactive';
    if (isPaused) return 'paused';
    return 'active';
  };

  // Get status text
  const getStatusText = () => {
    if (!isActive) return 'READY';
    if (isPaused) return 'PAUSED';
    return 'LIVE';
  };

  return (
    <div className="status-bar">
      {/* Status Indicator */}
      <div className="status-item">
        <div className={`status-indicator ${getStatusClass()}`}>
          <span className="status-pulse" />
          <Wifi size={12} />
        </div>
        <span className="status-label">{getStatusText()}</span>
      </div>

      {/* Session Time */}
      {isActive && (
        <>
          <div className="status-divider" />
          
          <div className="status-item">
            <Timer size={12} />
            <span className="status-value">{formatTime(time)}</span>
            <span className="status-label">Session Time</span>
          </div>

          {/* FPS */}
          <div className="status-divider" />
          
          <div className="status-item">
            <Gauge size={12} />
            <span className="status-value">{fps}</span>
            <span className="status-label">FPS</span>
          </div>

          {/* Face Detection Status */}
          <div className="status-divider" />
          
          <div className="status-item">
            <Eye size={12} />
            <span className={`status-value ${faceDetected ? 'success' : 'warning'}`}>
              {faceDetected ? 'DETECTED' : 'NO FACE'}
            </span>
          </div>

          {/* Current Emotion */}
          <div className="status-divider" />
          
          <div className="status-item">
            <Smile size={12} />
            <span className="status-value capitalize">{emotion}</span>
            <span className="status-label">Emotion</span>
          </div>
        </>
      )}
    </div>
  );
};

export default StatusBar;
