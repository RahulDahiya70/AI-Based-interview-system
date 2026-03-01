import { useState, useCallback, useEffect } from 'react';
import { Brain } from 'lucide-react';

// Import components
import {
  StatusBar,
  VideoFeed,
  PersonalityTraits,
  GestureDisplay,
  EmotionTimeline,
  ControlPanel,
  SettingsModal,
  DEFAULT_SETTINGS
} from './components';

// Import hooks
import { useAnalysis } from './hooks/useAnalysis';

import './App.css';

/**
 * Main App Component
 * AI Interview Assistant - Real-time interview analysis application
 */
function App() {
  // Settings state
  const [settings, setSettings] = useState(() => {
    // Try to load settings from localStorage
    const saved = localStorage.getItem('ai-interview-settings');
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  });
  const [showSettings, setShowSettings] = useState(false);

  // Use the analysis hook
  const {
    isActive,
    isPaused,
    fps,
    emotion,
    pose,
    personality,
    emotionHistory,
    faceDetected,
    videoRef,
    canvasRef,
    start,
    pause,
    resume,
    stop
  } = useAnalysis({
    enableEmotion: settings.enableEmotion,
    enablePose: settings.enablePose,
    showFaceBoxes: settings.showFaceBoxes,
    showPoseSkeleton: settings.showPoseSkeleton
  });

  // Save settings to localStorage when they change
  useEffect(() => {
    localStorage.setItem('ai-interview-settings', JSON.stringify(settings));
  }, [settings]);

  // Handle settings change
  const handleSettingsChange = useCallback((key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  }, []);

  // Reset settings to defaults
  const handleResetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  // Handle start
  const handleStart = useCallback(() => {
    start();
  }, [start]);

  // Handle pause
  const handlePause = useCallback(() => {
    pause();
  }, [pause]);

  // Handle stop
  const handleStop = useCallback(() => {
    stop();
  }, [stop]);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="logo">
          <Brain size={28} className="logo-icon" />
          <h1>AI Interview Assistant</h1>
        </div>
        <div className="header-info">
          <span className="tagline">Real-time Interview Analysis</span>
        </div>
      </header>

      {/* Status Bar */}
      <StatusBar 
        isActive={isActive}
        isPaused={isPaused}
        fps={fps}
        emotion={emotion?.emotion || 'neutral'}
        faceDetected={faceDetected}
      />

      {/* Main Content */}
      <main className="app-main">
        <div className="content-grid">
          {/* Video Section */}
          <div className="video-section">
            <VideoFeed 
              videoRef={videoRef}
              canvasRef={canvasRef}
              isActive={isActive}
              isPaused={isPaused}
              showFaceBoxes={settings.showFaceBoxes}
              showPoseSkeleton={settings.showPoseSkeleton}
            />
            
            <ControlPanel 
              isActive={isActive}
              isPaused={isPaused}
              onStart={handleStart}
              onPause={handlePause}
              onResume={resume}
              onStop={handleStop}
              settings={settings}
              onSettingsChange={handleSettingsChange}
              onOpenSettings={() => setShowSettings(true)}
            />
          </div>

          {/* Analysis Section */}
          <div className="analysis-section">
            <div className="analysis-cards">
              <PersonalityTraits traits={personality} />
              <GestureDisplay 
                gestures={pose?.gestures || []} 
                pose={pose}
              />
              <EmotionTimeline emotionHistory={emotionHistory} />
            </div>

            {/* Current Emotion Card */}
            <div className="current-emotion card">
              <h3>Current Emotion</h3>
              <div className="emotion-display">
                <SmileIcon emotion={emotion?.emotion || 'neutral'} />
                <span className="emotion-name">
                  {(emotion?.emotion || 'neutral').charAt(0).toUpperCase() + (emotion?.emotion || 'neutral').slice(1)}
                </span>
                <span className="emotion-confidence">
                  {emotion?.intensities?.[emotion?.emotion] || 100}% confidence
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSettingsChange={handleSettingsChange}
        onReset={handleResetSettings}
      />
    </div>
  );
}

/**
 * Smile Icon Component
 * Displays emoji based on emotion
 */
const SmileIcon = ({ emotion }) => {
  const emojiMap = {
    happy: '😊',
    surprised: '😲',
    neutral: '😐',
    sad: '😢',
    angry: '😠',
    fearful: '😨',
    disgusted: '🤢'
  };

  return (
    <span className="emotion-emoji" role="img" aria-label={emotion}>
      {emojiMap[emotion] || '😐'}
    </span>
  );
};

export default App;
