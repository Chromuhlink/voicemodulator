# VoiceModulate - Real-time Voice Effects

A mobile-first web application for real-time voice modulation with pitch shifting, reverb, and echo effects. Built with vanilla JavaScript and the Web Audio API.

![VoiceModulate](https://img.shields.io/badge/Built%20with-Web%20Audio%20API-6c5ce7)
![Mobile First](https://img.shields.io/badge/Mobile-First-00d4aa)
![Zero Config](https://img.shields.io/badge/Deploy-Vercel-000000)

## Features

- **Real-time Voice Processing**: Instant audio feedback with minimal latency
- **Pitch Shifting**: Adjust pitch from -12 to +12 semitones
- **Reverb Effect**: Add spatial depth to your voice
- **Echo/Delay**: Create echo effects with adjustable feedback
- **Volume Control**: Fine-tune output levels
- **Visual Feedback**: Beautiful audio visualization showing waveforms and frequency bars
- **Quick Presets**: One-tap presets (Robot, Deep Voice, Chipmunk, Cave, Radio)
- **Mobile-First Design**: Optimized for touch interfaces
- **Dark Mode**: Easy on the eyes in any lighting
- **PWA Ready**: Installable as a progressive web app

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Audio**: Web Audio API
- **Deployment**: Vercel (zero configuration)
- **No Build Tools**: Direct deployment, no npm or webpack needed

## Quick Start

### Local Development

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. That's it! No build process required.

Alternatively, use a local server:

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (if you have it)
npx serve
```

Then open `http://localhost:8000` in your browser.

### Deploy to Vercel

#### Option 1: Using Vercel CLI

```bash
# Install Vercel CLI (one time)
npm i -g vercel

# Deploy from project directory
cd /Users/chromuhkey/0xchromuh/voicemodulate
vercel

# Follow the prompts - it's zero configuration!
```

#### Option 2: Using Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import this repository (or drag/drop the folder)
4. Click "Deploy" - no configuration needed!

#### Option 3: Deploy Button

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/voicemodulate)

## Usage

1. **Grant Microphone Access**: Click "Start Microphone" and allow browser access
2. **Speak**: Talk into your microphone to hear real-time effects
3. **Adjust Controls**:
   - Use sliders to fine-tune pitch, reverb, echo, and volume
   - Try quick presets for instant transformations
4. **Monitor Audio**: Watch the visualizer for real-time audio feedback
5. **Use Headphones**: Recommended to prevent feedback loops

## Browser Compatibility

Works on all modern browsers that support Web Audio API:

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14.1+
- ✅ Mobile Safari (iOS 14.1+)
- ✅ Chrome Mobile (Android)

**Note**: Requires HTTPS in production for microphone access (Vercel provides this automatically)

## Project Structure

```
voicemodulate/
├── index.html          # Main HTML structure
├── styles.css          # Mobile-first CSS styling
├── app.js              # Web Audio API implementation
├── manifest.json       # PWA configuration
├── vercel.json         # Vercel deployment config
└── README.md           # This file
```

## How It Works

### Audio Signal Flow

```
Microphone Input
    ↓
MediaStreamSource
    ↓
Analyser (for visualization)
    ↓
Pitch Shift Node
    ↓
Dry/Wet Split
    ↓         ↓
Dry Gain   Convolver (Reverb)
    ↓         ↓
    ↓     Wet Gain
    ↓         ↓
    └─→ Merger ←┘
         ↓
    Delay Node (Echo)
         ↓
    Feedback Loop
         ↓
    Volume Control
         ↓
    Speakers/Headphones
```

### Key Components

- **AudioContext**: Main Web Audio API context
- **MediaStreamSource**: Captures microphone input
- **Analyser**: Provides frequency/time domain data for visualization
- **GainNodes**: Control volume and dry/wet mixing
- **ConvolverNode**: Creates reverb using impulse response
- **DelayNode**: Implements echo effect with feedback

## Customization

### Add New Presets

Edit the `applyPreset()` method in `app.js`:

```javascript
const presets = {
    yourPreset: {
        pitch: 5,      // -12 to 12
        reverb: 40,    // 0 to 100
        delay: 30,     // 0 to 100
        volume: 80     // 0 to 100
    }
};
```

### Modify Colors

Edit CSS variables in `styles.css`:

```css
:root {
    --accent-primary: #6c5ce7;    /* Main accent color */
    --accent-secondary: #a29bfe;  /* Secondary accent */
    --bg-primary: #0f0f1e;        /* Background */
    /* ... */
}
```

### Adjust Audio Processing

Modify audio parameters in `app.js`:

```javascript
// Change reverb length
const length = sampleRate * 2; // 2 seconds

// Adjust delay time
this.delayNode.delayTime.value = 0.3; // 300ms

// Change analyser resolution
this.analyser.fftSize = 2048;
```

## Performance Tips

- **Use headphones** to prevent audio feedback
- **Lower reverb** on slower devices for better performance
- **Close other tabs** using microphone/audio for best results
- **Refresh page** if audio becomes distorted

## Troubleshooting

### Microphone not working
- Check browser permissions (usually an icon in the address bar)
- Ensure you're using HTTPS (required for production)
- Try a different browser
- Check system microphone settings

### Audio feedback/echo
- Use headphones instead of speakers
- Lower the volume
- Reduce reverb and echo settings

### Distorted audio
- Lower the volume slider
- Reduce the pitch shift amount
- Refresh the page to reset audio context

### No visualization
- Ensure microphone is active (status indicator should be green)
- Try speaking louder
- Check browser console for errors

## Security & Privacy

- **No data collection**: All processing happens locally in your browser
- **No server uploads**: Audio never leaves your device
- **Permissions**: Only requests microphone access when you click "Start"
- **HTTPS**: Secure connection required for microphone access

## Future Enhancements

Potential features for iteration:

- [ ] Recording and download functionality
- [ ] More advanced pitch shifting algorithm
- [ ] Additional effects (distortion, chorus, flanger)
- [ ] Custom reverb impulse responses
- [ ] Real-time frequency spectrum analyzer
- [ ] Social sharing with audio clips
- [ ] Voice presets from popular characters
- [ ] MIDI controller support
- [ ] Multi-effect chaining

## Contributing

This is a rapid prototype. Contributions welcome:

1. Fork the repository
2. Create your feature branch
3. Make your changes
4. Test on mobile and desktop
5. Submit a pull request

## License

MIT License - feel free to use this project however you'd like!

## Credits

Built with:
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- Vanilla JavaScript (no frameworks!)
- Love for rapid prototyping

---

**Built in 6 days** | Mobile-first | Zero dependencies | Deploy in seconds

For questions or feedback, open an issue on GitHub!
