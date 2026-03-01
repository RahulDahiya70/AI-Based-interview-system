import { useState, useEffect, useRef } from 'react';
import { Camera, AlertCircle, Video, VideoOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * VideoFeed Component
 * Handles camera input and displays video feed with overlays
 */
const VideoFeed = ({ 
  videoRef, 
  canvasRef, 
  isActive = false, 
  isPaused = false,
  showFaceBoxes = true,
  showPoseSkeleton = false,
  onFaceDetected,
  onCameraReady,
  onCameraError
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const containerRef = useRef(null);

  // Initialize camera when active
  useEffect(() => {
    if (!isActive) return;

    const video = videoRef?.current;
    if (!video) return;

    let stream = null;

    const initCamera = async () => {
      try {
        setIsLoading(true);
        setHasError(false);

        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            width: { ideal: 1280 }, 
            height: { ideal: 720 }, 
            facingMode: 'user',
            frameRate: { ideal: 30 }
          },
          audio: false
        });

        video.srcObject = stream;
        
        video.onloadedmetadata = () => {
          video.play().then(() => {
            setIsLoading(false);
            onCameraReady?.(true);
          }).catch(err => {
            console.error('Failed to play video:', err);
            setHasError(true);
            setIsLoading(false);
            onCameraError?.(err);
          });
        };

        video.onerror = () => {
          setHasError(true);
          setIsLoading(false);
          onCameraError?.('Video load error');
        };

      } catch (err) {
        console.error('Camera error:', err);
        setHasError(true);
        setIsLoading(false);
        
        if (err.name === 'NotAllowedError') {
          onCameraError?.('Camera permission denied');
        } else if (err.name === 'NotFoundError') {
          onCameraError?.('No camera found');
        } else {
          onCameraError?.(err.message);
        }
      }
    };

    initCamera();

    // Cleanup function
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (video.srcObject) {
        video.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, [isActive, videoRef, onCameraReady, onCameraError]);

  // Handle pause/resume visual
  const getOverlayMessage = () => {
    if (!isActive) {
      return {
        icon: Camera,
        title: 'Camera Ready',
        subtitle: 'Click Start to begin analysis'
      };
    }
    
    if (isLoading) {
      return {
        icon: Video,
        title: 'Initializing...',
        subtitle: 'Please wait while camera loads'
      };
    }
    
    if (hasError) {
      return {
        icon: AlertCircle,
        title: 'Camera Error',
        subtitle: 'Unable to access camera'
      };
    }
    
    if (isPaused) {
      return {
        icon: VideoOff,
        title: 'Paused',
        subtitle: 'Analysis is paused'
      };
    }

    return null;
  };

  const overlay = getOverlayMessage();

  // Toggle camera on/off
  const toggleCamera = () => {
    const video = videoRef?.current;
    if (!video || !video.srcObject) return;

    const tracks = video.srcObject.getTracks();
    tracks.forEach(track => {
      if (track.kind === 'video') {
        track.enabled = !track.enabled;
      }
    });
    setIsCameraOn(tracks[0]?.enabled ?? false);
  };

  return (
    <div className="video-feed-container" ref={containerRef}>
      {/* Video Element */}
      <video 
        ref={videoRef} 
        className={`video-feed ${!isCameraOn ? 'video-off' : ''}`}
        autoPlay 
        playsInline 
        muted
        style={{ 
          transform: 'scaleX(-1)',
          display: isActive && !hasError ? 'block' : 'none'
        }}
      />

      {/* Canvas Overlay */}
      <canvas 
        ref={canvasRef} 
        className="video-canvas"
        style={{ transform: 'scaleX(-1)' }}
      />

      {/* Video Overlay */}
      <div className="video-overlay">
        <AnimatePresence mode="wait">
          {overlay && (
            <motion.div 
              key={overlay.title}
              className="video-placeholder"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              {isLoading && isActive ? (
                <div className="loading-spinner" />
              ) : (
                <overlay.icon 
                  size={64} 
                  className={hasError ? 'error-icon' : ''} 
                />
              )}
              <p className="overlay-title">{overlay.title}</p>
              <p className="overlay-subtitle">{overlay.subtitle}</p>
              
              {hasError && (
                <button 
                  className="btn btn-secondary retry-btn"
                  onClick={() => {
                    setHasError(false);
                    setIsLoading(true);
                    // Trigger re-initialization
                    const event = new CustomEvent('reinitCamera');
                    window.dispatchEvent(event);
                  }}
                >
                  Retry
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Live Indicator */}
      {isActive && !hasError && !isLoading && isCameraOn && (
        <motion.div 
          className="live-indicator"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <span className="live-pulse" />
          <span>{isPaused ? 'PAUSED' : 'LIVE'}</span>
        </motion.div>
      )}

      {/* Camera Toggle Button (when active) */}
      {isActive && !hasError && (
        <button 
          className="camera-toggle-btn"
          onClick={toggleCamera}
          title={isCameraOn ? 'Turn off camera' : 'Turn on camera'}
        >
          {isCameraOn ? <Video size={16} /> : <VideoOff size={16} />}
        </button>
      )}

      {/* Face Detection Status */}
      {isActive && !hasError && !isLoading && (
        <div className={`face-status ${isCameraOn ? 'visible' : ''}`}>
          {isCameraOn ? (
            <>
              <span className="face-dot detected" />
              <span>Camera Active</span>
            </>
          ) : (
            <>
              <span className="face-dot off" />
              <span>Camera Off</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoFeed;
