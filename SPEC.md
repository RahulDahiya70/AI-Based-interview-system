# AI Interview Assistant - Specification Document

## 1. Project Overview

**Project Name:** AI Interview Assistant  
**Project Type:** Web Application (Real-time Interview Analysis Tool)  
**Core Functionality:** An AI-powered web application that analyzes interviewer's gestures, facial expressions, and body language in real-time to predict personality traits and provide insights to job candidates.  
**Target Users:** Job candidates preparing for or attending interviews

---

## 2. UI/UX Specification

### Layout Structure

**Main Sections:**
1. **Header** - App logo, navigation, and session controls
2. **Video Feed Section** - Main area showing camera feed with AI overlays
3. **Analysis Dashboard** - Real-time insights and personality predictions
4. **Control Panel** - Start/stop recording, settings, and export options

**Grid Layout:**
- Desktop: 70% video feed | 30% analysis panel (side-by-side)
- Tablet: 60% video feed | 40% analysis panel
- Mobile: Stacked layout (video on top, analysis below)

### Responsive Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Visual Design

**Color Palette:**
- Primary: `#0F172A` (Dark Navy - backgrounds)
- Secondary: `#1E293B` (Slate - cards/panels)
- Accent: `#06B6D4` (Cyan - highlights, buttons)
- Success: `#10B981` (Emerald - positive indicators)
- Warning: `#F59E0B` (Amber - caution indicators)
- Danger: `#EF4444` (Red - negative indicators)
- Text Primary: `#F8FAFC` (Off-white)
- Text Secondary: `#94A3B8` (Muted gray)
- Border: `#334155` (Dark gray)

**Typography:**
- Font Family: `'Outfit', sans-serif` (headings), `'IBM Plex Sans', sans-serif` (body)
- Heading 1: 32px, weight 700
- Heading 2: 24px, weight 600
- Heading 3: 18px, weight 600
- Body: 14px, weight 400
- Small: 12px, weight 400

**Spacing System:**
- Base unit: 4px
- XS: 4px | SM: 8px | MD: 16px | LG: 24px | XL: 32px | 2XL: 48px

**Visual Effects:**
- Card shadows: `0 4px 20px rgba(0, 0, 0, 0.3)`
- Glassmorphism on panels: `backdrop-filter: blur(12px)`
- Gradient overlays on video: `linear-gradient(180deg, transparent 60%, #0F172A)`
- Smooth transitions: `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`
- Pulse animation on live indicators
- Skeleton loading states

### Components

**1. Video Feed Container**
- Live camera feed with AI visualization overlays
- Face detection bounding boxes (cyan color)
- Pose skeleton overlay (body keypoints)
- Expression indicators as floating badges
- States: Loading, Active, Paused, Error

**2. Analysis Cards**
- Personality trait bars with percentage
- Emotion timeline (last 30 seconds)
- Gesture frequency counters
- Confidence scores for predictions
- States: Loading, Active, No Data

**3. Control Buttons**
- Primary: Filled cyan background, white text
- Secondary: Transparent with cyan border
- Icon buttons: Circular, subtle background
- States: Default, Hover (scale 1.05), Active (scale 0.98), Disabled (opacity 0.5)

**4. Personality Traits Display**
- Circular progress indicators for each trait
- Traits: Confidence, Openness, Friendliness, Professionalism, Engagement
- Color-coded based on intensity

**5. Gesture Indicators**
- Real-time badges showing detected gestures
- Categories: Nodding, Crossing Arms, Leaning, Hand Gestures, Eye Contact

---

## 3. Functionality Specification

### Core Features

**F1: Real-time Face Detection & Expression Analysis**
- Detect faces using MediaPipe Face Detection
- Identify 7 basic emotions: Happy, Sad, Angry, Fearful, Disgusted, Surprised, Neutral
- Calculate emotion intensities (0-100%)
- Track emotion changes over time

**F2: Body Pose Detection**
- Detect 33 body keypoints using MediaPipe Pose
- Analyze posture: upright, leaning forward, leaning back
- Track arm positions: crossed, open, gesturing
- Monitor head position: nodding, shaking, tilting

**F3: Gesture Recognition**
- Nodding detection (up/down head movement)
- Head shaking (left/right)
- Hand raising gestures
- Crossed arms detection
- Leaning detection

**F4: Personality Prediction**
Based on combined analysis:
- **Confidence**: Based on eye contact, posture, voice (if audio)
- **Openness**: Based on hand gestures, facial expressiveness
- **Friendliness**: Based on smile frequency, eye contact, leaning
- **Professionalism**: Based on posture, expression neutrality
- **Engagement**: Based on nodding, eye contact, forward leaning

**F5: Session Recording & Export**
- Record analysis session
- Export analysis report as PDF
- Save session data as JSON

### User Interactions and Flows

**Main Flow:**
1. User opens app → Landing page with "Start Analysis" button
2. User clicks "Start" → Camera permission request
3. Permission granted → Live analysis begins
4. Real-time insights displayed alongside video
5. User can pause/resume analysis
6. End session → View summary report

**Settings Flow:**
1. Click settings icon → Modal with options
2. Toggle: Show face boxes, Show pose skeleton, Enable audio
3. Save settings → Applied immediately

### Data Handling

- All processing done client-side (privacy-focused)
- Session data stored in browser (localStorage)
- No server-side storage of video/audio
- Export generates local files

### Edge Cases

- Camera permission denied: Show error with instructions
- No face detected: Display "No face detected" message
- Multiple faces: Analyze the largest/closest face
- Poor lighting: Show warning about accuracy
- Browser not supported: Show compatibility message

---

## 4. Technical Architecture

### Tech Stack

**Frontend:**
- React 18 (UI framework)
- Vite (build tool)
- MediaPipe (face detection, pose estimation)
- TensorFlow.js (ML inference in browser)
- Framer Motion (animations)
- Lucide React (icons)

**Backend (Optional for advanced features):**
- Python FastAPI
- OpenCV for video processing

### File Structure
```
/AI-based-interview/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── components/
│   │   ├── VideoFeed.jsx
│   │   ├── AnalysisPanel.jsx
│   │   ├── PersonalityTraits.jsx
│   │   ├── GestureDisplay.jsx
│   │   ├── EmotionTimeline.jsx
│   │   └── ControlPanel.jsx
│   ├── hooks/
│   │   ├── useFaceDetection.js
│   │   ├── usePoseDetection.js
│   │   └── useAnalysis.js
│   └── utils/
│       ├── faceDetection.js
│       ├── poseDetection.js
│       └── personalityAnalysis.js
```

---

## 5. Acceptance Criteria

### Visual Checkpoints
- [ ] Dark theme with cyan accents renders correctly
- [ ] Video feed displays with proper overlay effects
- [ ] Analysis cards show with glassmorphism effect
- [ ] Responsive layout works on mobile/tablet/desktop
- [ ] Animations are smooth (60fps)
- [ ] Loading states display skeleton UI

### Functional Checkpoints
- [ ] Camera permission request works
- [ ] Face detection runs in real-time
- [ ] Pose detection runs in real-time
- [ ] Emotions display with percentages
- [ ] Personality traits calculate and display
- [ ] Gesture detection triggers visual indicators
- [ ] Start/Stop/Pause controls work
- [ ] Settings modal opens and saves

### Performance Checkpoints
- [ ] App loads in under 3 seconds
- [ ] Analysis runs at 15+ FPS minimum
- [ ] No memory leaks during extended sessions
- [ ] Works in Chrome, Firefox, Edge (latest versions)
