# VoiceModulate - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     USER INTERFACE                          │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐      │
│  │  Visualizer  │  │   Controls  │  │   Presets    │      │
│  │   (Canvas)   │  │  (Sliders)  │  │  (Buttons)   │      │
│  └──────────────┘  └─────────────┘  └──────────────┘      │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                   JAVASCRIPT LAYER                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         VoiceModulator Class (app.js)                │  │
│  │  - Event Handlers                                    │  │
│  │  - UI State Management                               │  │
│  │  - Audio Graph Setup                                 │  │
│  │  - Visualization Rendering                           │  │
│  └──────────────────────────────────────────────────────┘  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                   WEB AUDIO API                             │
│                                                              │
│  ┌──────────────┐                                           │
│  │ Microphone   │                                           │
│  │   Input      │                                           │
│  └──────┬───────┘                                           │
│         │                                                    │
│         ▼                                                    │
│  ┌──────────────────┐                                       │
│  │ MediaStreamSource│                                       │
│  └─────────┬────────┘                                       │
│            │                                                 │
│            ▼                                                 │
│  ┌──────────────────┐                                       │
│  │  AnalyserNode    │──────┐ (FFT for visualization)       │
│  └─────────┬────────┘      │                                │
│            │                │                                │
│            ▼                ▼                                │
│  ┌──────────────────┐  ┌─────────────┐                     │
│  │ PitchShiftNode   │  │ Visualizer  │                     │
│  │   (GainNode)     │  │   Canvas    │                     │
│  └─────────┬────────┘  └─────────────┘                     │
│            │                                                 │
│            ├────────────────────┐                           │
│            │                    │                           │
│            ▼                    ▼                           │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │   DryGainNode    │  │  ConvolverNode   │               │
│  │   (Direct Path)  │  │    (Reverb)      │               │
│  └─────────┬────────┘  └─────────┬────────┘               │
│            │                      │                         │
│            │                      ▼                         │
│            │            ┌──────────────────┐               │
│            │            │   WetGainNode    │               │
│            │            └─────────┬────────┘               │
│            │                      │                         │
│            └──────┬───────────────┘                         │
│                   │                                          │
│                   ▼                                          │
│         ┌──────────────────┐                                │
│         │   Merger Node    │                                │
│         └─────────┬────────┘                                │
│                   │                                          │
│                   ▼                                          │
│         ┌──────────────────┐                                │
│         │    DelayNode     │◄────┐                          │
│         │     (Echo)       │     │                          │
│         └─────────┬────────┘     │                          │
│                   │               │                          │
│                   ▼               │                          │
│         ┌──────────────────┐     │                          │
│         │  FeedbackNode    │─────┘                          │
│         │   (Echo Loop)    │                                │
│         └─────────┬────────┘                                │
│                   │                                          │
│                   ▼                                          │
│         ┌──────────────────┐                                │
│         │   Volume Gain    │                                │
│         └─────────┬────────┘                                │
│                   │                                          │
│                   ▼                                          │
│         ┌──────────────────┐                                │
│         │ AudioDestination │                                │
│         │   (Speakers)     │                                │
│         └──────────────────┘                                │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. User Interface Layer (`index.html` + `styles.css`)

**Components:**
- **Visualizer Canvas**: Real-time waveform and frequency display
- **Control Sliders**: Pitch, Reverb, Echo, Volume
- **Preset Buttons**: Quick effect combinations
- **Status Indicator**: Shows mic active/inactive state
- **Toggle Button**: Start/Stop microphone
- **Error Modal**: User-friendly error messages

**Styling:**
- Mobile-first responsive design
- Touch-optimized (larger hit areas)
- Dark mode by default
- CSS Grid and Flexbox layouts
- Custom CSS properties for theming

### 2. Application Logic (`app.js`)

**VoiceModulator Class:**

```javascript
class VoiceModulator {
    // Audio Context & Nodes
    audioContext
    stream
    source
    analyser
    gainNode
    pitchShiftNode
    delayNode
    feedbackNode
    convolverNode
    dryGainNode
    wetGainNode

    // State
    isActive

    // UI References
    canvas
    sliders
    buttons

    // Methods
    init()                  // Setup event listeners
    toggleMicrophone()      // Start/stop audio
    startMicrophone()       // Initialize audio graph
    stopMicrophone()        // Clean up resources
    updatePitch()           // Adjust pitch shift
    updateReverb()          // Adjust wet/dry mix
    updateDelay()           // Adjust echo feedback
    updateVolume()          // Adjust output gain
    applyPreset()           // Load preset configurations
    visualize()             // Render audio visualization
    createReverbImpulse()   // Generate reverb impulse response
}
```

### 3. Web Audio API Graph

**Signal Flow:**

1. **Input**: `getUserMedia()` → `MediaStreamSource`
2. **Analysis**: `AnalyserNode` (for visualization)
3. **Processing**:
   - Pitch shift (gain-based approximation)
   - Dry/Wet split for reverb
   - Convolver for reverb effect
   - Delay with feedback for echo
4. **Output**: `GainNode` (volume) → `AudioDestination`

**Node Connections:**

```javascript
source → analyser → pitchShift → [dry, wet] → merger → delay → volume → output
                                      ↓
                                  convolver
```

## File Architecture

```
voicemodulate/
│
├── index.html              # Main HTML structure
│   ├── Header              # Title and subtitle
│   ├── Main Content
│   │   ├── Visualizer      # Canvas element
│   │   ├── Toggle Button   # Mic on/off
│   │   └── Controls        # Sliders and presets
│   ├── Footer              # Attribution
│   └── Modal               # Error handling
│
├── styles.css              # Styling
│   ├── CSS Variables       # Color scheme
│   ├── Layout              # Flexbox/Grid
│   ├── Components          # Buttons, sliders, etc.
│   └── Responsive          # Media queries
│
├── app.js                  # Application logic
│   ├── VoiceModulator      # Main class
│   ├── Event Handlers      # UI interactions
│   ├── Audio Processing    # Web Audio API
│   └── Visualization       # Canvas rendering
│
├── manifest.json           # PWA configuration
├── sw.js                   # Service worker
├── vercel.json             # Deployment config
└── favicon.svg             # App icon
```

## Data Flow

### User Interaction Flow

```
User clicks "Start"
    ↓
Request mic permission
    ↓
Create AudioContext
    ↓
Build audio graph
    ↓
Connect nodes
    ↓
Start visualization loop
    ↓
Enable controls
    ↓
Listen for slider changes
    ↓
Update audio parameters in real-time
    ↓
User hears modified voice
```

### Audio Processing Flow

```
Microphone captures sound
    ↓
Convert to digital audio stream
    ↓
Feed to AnalyserNode (copy data for viz)
    ↓
Apply pitch shift (gain adjustment)
    ↓
Split signal:
    ├─> Direct path (dry)
    └─> Convolver (reverb) → wet
    ↓
Merge dry and wet signals
    ↓
Apply delay effect
    ↓
Feedback loop for echo
    ↓
Apply volume control
    ↓
Output to speakers/headphones
```

### Visualization Flow

```
requestAnimationFrame()
    ↓
Get time domain data from analyser
    ↓
Get frequency data from analyser
    ↓
Clear canvas
    ↓
Draw waveform (line)
    ↓
Draw frequency bars
    ↓
Apply glow effects
    ↓
Loop
```

## State Management

**Application States:**

```javascript
{
    isActive: boolean,          // Mic on/off
    pitch: -12 to 12,          // Semitones
    reverb: 0 to 100,          // Wet mix %
    delay: 0 to 100,           // Feedback %
    volume: 0 to 100           // Output level %
}
```

**UI States:**

- **Inactive**: Controls disabled, gray status dot
- **Active**: Controls enabled, green pulsing dot
- **Error**: Modal displayed with error message

## Event System

```
User Events:
├── Click toggle button → toggleMicrophone()
├── Slide pitch → updatePitch()
├── Slide reverb → updateReverb()
├── Slide delay → updateDelay()
├── Slide volume → updateVolume()
├── Click preset → applyPreset()
└── Click close modal → hideErrorModal()

Browser Events:
├── DOMContentLoaded → init()
├── resize → resizeCanvas()
└── visibilitychange → (optional pause/resume)

Audio Events:
├── getUserMedia success → startMicrophone()
├── getUserMedia error → showErrorModal()
└── audioContext.state change → (handle suspend/resume)
```

## Performance Considerations

### Optimization Strategies:

1. **Canvas Rendering**:
   - Use `requestAnimationFrame` for smooth 60fps
   - Scale canvas to device pixel ratio
   - Reuse data arrays (avoid allocation)

2. **Audio Processing**:
   - Minimize node count in audio graph
   - Use single audio context
   - Properly clean up resources on stop

3. **Memory Management**:
   - Stop all tracks when microphone stopped
   - Close audio context properly
   - Cancel animation frames

4. **Event Handling**:
   - Debounce slider changes (implicit via input event)
   - Use event delegation where possible
   - Remove listeners on cleanup

## Security Model

```
Browser Security:
├── HTTPS Required (getUserMedia)
├── User Permission Required (mic access)
├── Same-Origin Policy (enforced)
└── Content Security Policy (optional)

Data Privacy:
├── No server communication
├── No data storage
├── No analytics/tracking
└── Local processing only
```

## Deployment Architecture

```
Developer Machine
    ↓
Git Repository (optional)
    ↓
Vercel CLI / Dashboard
    ↓
Vercel Edge Network (CDN)
    ↓
User's Browser
```

**Vercel Features Used:**
- Zero-config deployment
- Automatic HTTPS
- Global CDN
- Edge caching
- Custom headers (permissions policy)

## Browser Compatibility Matrix

| Feature | Chrome | Safari | Firefox | Edge |
|---------|--------|--------|---------|------|
| Web Audio API | ✅ | ✅ | ✅ | ✅ |
| getUserMedia | ✅ | ✅ | ✅ | ✅ |
| Canvas API | ✅ | ✅ | ✅ | ✅ |
| Service Worker | ✅ | ✅ | ✅ | ✅ |
| CSS Grid | ✅ | ✅ | ✅ | ✅ |
| ES6 Classes | ✅ | ✅ | ✅ | ✅ |

## Error Handling Strategy

```
Error Types:
├── Permission Denied → Show modal with instructions
├── No Microphone → Show "device not found" message
├── Audio Context Failed → Show generic error
├── Browser Not Supported → Show upgrade message
└── Unknown Error → Show error.message
```

## Testing Strategy

**Manual Testing:**
- ✅ Microphone access on different browsers
- ✅ All sliders functional
- ✅ All presets working
- ✅ Visual feedback accurate
- ✅ Mobile touch controls
- ✅ Responsive at different sizes
- ✅ Error states display correctly

**Automated Testing:**
- Not implemented (rapid prototype)
- Future: Jest for unit tests
- Future: Playwright for E2E tests

## Future Architecture Improvements

1. **Modular Structure**: Split into multiple JS files
2. **TypeScript**: Add type safety
3. **State Management**: Use Redux or similar
4. **Web Workers**: Offload processing
5. **WebAssembly**: Advanced pitch shifting
6. **Recording**: Add MediaRecorder API
7. **Backend**: Optional cloud storage
8. **Analytics**: Privacy-focused tracking

---

**Architecture Status**: Production-ready for MVP
**Scalability**: Handles single user (client-side only)
**Complexity**: Low (intentionally simple)
**Maintainability**: High (vanilla JS, well-commented)
