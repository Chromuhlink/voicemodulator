# Quick Deploy Guide

## Deploy to Vercel in 60 Seconds

### Method 1: Vercel CLI (Recommended)

```bash
# Install Vercel CLI globally (one time only)
npm i -g vercel

# Navigate to project directory
cd /Users/chromuhkey/0xchromuh/voicemodulate

# Deploy!
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? (your account)
# - Link to existing? No
# - Project name? voicemodulate (or your choice)
# - Directory? ./
# - Override settings? No

# Production deployment
vercel --prod
```

Your app will be live at: `https://voicemodulate.vercel.app` (or your custom URL)

### Method 2: GitHub + Vercel Dashboard

1. **Create GitHub repo** (if not already):
   ```bash
   cd /Users/chromuhkey/0xchromuh/voicemodulate
   git init
   git add .
   git commit -m "Initial commit: VoiceModulate app"
   gh repo create voicemodulate --public --source=. --push
   ```

2. **Deploy via Vercel**:
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Click "Deploy" (zero configuration needed!)

### Method 3: Drag & Drop

1. Go to https://vercel.com/new
2. Drag the `/Users/chromuhkey/0xchromuh/voicemodulate` folder into the browser
3. Click "Deploy"

## Testing Locally

### Python Server (No Installation)
```bash
cd /Users/chromuhkey/0xchromuh/voicemodulate
python3 -m http.server 8000
```
Open: http://localhost:8000

### Node.js Server
```bash
npx serve /Users/chromuhkey/0xchromuh/voicemodulate
```

### PHP Server
```bash
cd /Users/chromuhkey/0xchromuh/voicemodulate
php -S localhost:8000
```

## Important Notes

- **HTTPS Required**: Microphone access requires HTTPS (Vercel provides this automatically)
- **Permissions**: Users must grant microphone permission in browser
- **Headphones**: Recommend using headphones to prevent feedback
- **Mobile**: Fully responsive and touch-optimized

## Share Your App

After deployment, share your app:
- Direct URL: `https://your-app.vercel.app`
- Add to home screen on mobile for full-screen PWA experience
- Works on all modern browsers (Chrome, Safari, Firefox, Edge)

## Environment Variables

No environment variables needed! This is a client-side only app.

## Custom Domain

To add a custom domain on Vercel:
1. Go to your project settings
2. Click "Domains"
3. Add your domain
4. Update DNS records as shown

## Troubleshooting

**Build fails**: This is a static site - no build needed. Make sure Vercel detects it as static.

**Microphone doesn't work**:
- Ensure you're using HTTPS (Vercel auto-provides)
- Check browser permissions
- Try incognito/private mode

**App not loading**:
- Clear browser cache
- Check Vercel deployment logs
- Verify all files uploaded correctly

## What's Deployed

All these files go live:
- `/index.html` - Main app
- `/styles.css` - Styling
- `/app.js` - Audio logic
- `/manifest.json` - PWA config
- `/sw.js` - Service worker
- `/vercel.json` - Headers config

Total size: ~30KB (super fast loading!)

---

**Deploy time**: < 60 seconds
**Build time**: 0 seconds (no build needed)
**Cost**: Free tier supports plenty of traffic

Ready to go viral! 🚀
