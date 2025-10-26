# VoiceModulate - Quick Start

## Test Locally Right Now (30 seconds)

Open your terminal and run:

```bash
cd /Users/chromuhkey/0xchromuh/voicemodulate
python3 -m http.server 8000
```

Then open in your browser:
```
http://localhost:8000
```

**Important**: Local testing with `http://` has limitations. For full microphone access, you need HTTPS (which Vercel provides).

## Deploy to Production (60 seconds)

```bash
# Install Vercel CLI (one time)
npm i -g vercel

# Deploy
cd /Users/chromuhkey/0xchromuh/voicemodulate
vercel

# Or deploy to production immediately
vercel --prod
```

## Features to Test

1. **Click "Start Microphone"** - Grant permissions
2. **Speak or make sounds** - See visualizer react
3. **Try Pitch Slider** - Move up/down to change voice pitch
4. **Add Reverb** - Slide up for echo/space effect
5. **Enable Echo** - Add delay/repeat effect
6. **Test Presets** - Try "Chipmunk", "Deep Voice", "Cave", etc.
7. **Volume Control** - Adjust output level

## Pro Tips

- **Use headphones** to avoid feedback
- **Speak clearly** into your microphone
- **Mobile works great** - fully touch optimized
- **Try presets first** before manual adjustments
- **Cave preset** is perfect for dramatic effect
- **Chipmunk preset** is fun for social sharing

## What Makes This Special

- **Zero build tools** - Pure HTML/CSS/JS
- **Instant deploy** - No configuration needed
- **30KB total** - Loads in milliseconds
- **Works offline** - PWA with service worker
- **Mobile-first** - Designed for phones
- **Real-time** - No lag, instant effects

## File Structure

```
voicemodulate/
├── index.html      - Main app (6.7KB)
├── styles.css      - Mobile-first CSS (9KB)
├── app.js          - Web Audio logic (14KB)
├── manifest.json   - PWA config
├── sw.js           - Service worker
├── favicon.svg     - App icon
├── vercel.json     - Deployment config
└── README.md       - Full documentation
```

## Troubleshooting

**Microphone not working locally?**
- Use `https://localhost` or deploy to Vercel (HTTPS required)
- Check browser permissions (icon in address bar)

**No sound?**
- Ensure volume slider is up
- Check system audio settings
- Use headphones for best results

**Feedback/squealing?**
- Use headphones instead of speakers
- Lower the volume
- Reduce reverb and echo

## Share Your App

After deployment:
1. Get your URL: `https://your-app.vercel.app`
2. Share on social media
3. Add to phone home screen for app-like experience
4. Works on all modern browsers

## Next Steps

- Read [README.md](/Users/chromuhkey/0xchromuh/voicemodulate/README.md) for full documentation
- Read [DEPLOY.md](/Users/chromuhkey/0xchromuh/voicemodulate/DEPLOY.md) for deployment options
- Customize presets in `app.js`
- Change colors in `styles.css`
- Add your own effects

---

**Total setup time**: < 2 minutes
**Total app size**: 30KB
**Frameworks needed**: 0

Ready to modulate! 🎤
