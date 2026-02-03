# Beau AI Road Companion - Complete Deployment Package

## 🚀 Quick Deploy to Netlify

### Step 1: Get API Key
Get your free Gemini API key: https://aistudio.google.com/apikey

### Step 2: Upload to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/beau-companion.git
git push -u origin main
```

### Step 3: Deploy to Netlify
1. Go to https://app.netlify.com
2. Click "Add new site" → "Import an existing project"
3. Choose GitHub → Select your repository
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
5. Click "Deploy"

### Step 4: Add API Key
1. In Netlify → Site settings → Environment variables
2. Add variable:
   - Key: `VITE_GEMINI_API_KEY`
   - Value: Your Gemini API key
3. Trigger new deploy

### Step 5: Add Custom Domain (Optional)
1. Domain management → Add custom domain
2. Enter: `beau.communitycarecrew.site`
3. Add CNAME record in your DNS:
   - Host: `beau`
   - Points to: `your-site.netlify.app`

## ✅ What's Included

- ✅ App.tsx with proper API key handling
- ✅ All 3 personalities (Beau, Brooklyn, Bose)
- ✅ 20+ retail chains covered
- ✅ Camera components (CameraFeed.tsx)
- ✅ All UI components
- ✅ Audio utilities
- ✅ Proper TypeScript config
- ✅ Vite build config

## 📱 Using on Your Phone

Once deployed:
1. Open in Safari/Chrome
2. Allow microphone/camera permissions
3. Tap "Add to Home Screen"
4. Use like a native app!

## 🔧 Local Development

```bash
# Install dependencies
npm install

# Create .env.local
echo "VITE_GEMINI_API_KEY=your_api_key_here" > .env.local

# Run dev server
npm run dev

# Build for production
npm run build
```

## 📁 File Structure

```
beau-complete/
├── components/
│   ├── CameraFeed.tsx       ← Camera functionality
│   ├── FatigueAlert.tsx     ← Safety warnings
│   ├── Header.tsx           ← Top bar
│   ├── MainDisplay.tsx      ← Main UI
│   └── Sidebar.tsx          ← Observations panel
├── services/
│   └── audioUtils.ts        ← Audio processing
├── App.tsx                  ← Main app
├── constants.tsx            ← Personalities
├── types.ts                 ← TypeScript types
├── index.tsx                ← Entry point
├── index.html               ← HTML template
├── package.json             ← Dependencies
├── tsconfig.json            ← TypeScript config
├── vite.config.ts           ← Build config
└── .env.example             ← API key example
```

## 🐛 Troubleshooting

### "Blank screen"
- Check API key is set in Netlify
- Check browser console (F12)
- Verify build succeeded in Netlify logs

### "Camera not working"
- Must use HTTPS (Netlify provides this)
- Allow camera permissions in browser
- Try different browser

### "No voice response"
- Check API key is correct
- Check microphone permissions
- Look for errors in console

## 🎯 Success Checklist

Before going live:
- [ ] API key added to Netlify as `VITE_GEMINI_API_KEY`
- [ ] Fresh deploy triggered
- [ ] Site loads with dark background
- [ ] Can select personalities
- [ ] CONNECT button visible
- [ ] Camera feed appears when connected
- [ ] Site is HTTPS

Ready to roll! 🛣️
