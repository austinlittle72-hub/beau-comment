# 📱 Getting Beau on Your Phone - Complete Guide

## 🔐 API Key Setup (Required First)

### Get Your Google Gemini API Key (FREE)
1. Go to https://aistudio.google.com/apikey
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key (looks like: `AIzaSyA...`)

**Important:** Keep this key private! Don't share it or commit it to GitHub.

---

## 🚀 Option 1: Deploy to Netlify (RECOMMENDED for Phone)

### Why Netlify?
- ✅ Works on ANY phone (iOS or Android)
- ✅ Access via web browser
- ✅ No app store needed
- ✅ Free hosting
- ✅ HTTPS secure
- ✅ Easy to update

### Steps:

**1. Prepare Your Code**
```bash
# Unzip the beau-enhanced.zip file
cd beau-enhanced

# Create .env.local file with your API key
echo "VITE_GEMINI_API_KEY=your_actual_api_key_here" > .env.local
```

**2. Update App.tsx to use VITE prefix**
Open `App.tsx` and change line 66 from:
```javascript
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
```
To:
```javascript
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
```

**3. Create GitHub Repository**
```bash
# Initialize git
git init
git add .
git commit -m "Initial commit - Beau AI Road Companion"

# Create repo on GitHub (https://github.com/new)
# Then connect and push:
git remote add origin https://github.com/YOUR_USERNAME/beau-ai-companion.git
git branch -M main
git push -u origin main
```

**4. Deploy to Netlify**
- Go to https://app.netlify.com
- Click "Add new site" → "Import an existing project"
- Choose GitHub and select your repository
- **Build settings:**
  - Build command: `npm run build`
  - Publish directory: `dist`
- Click "Deploy site"

**5. Add Environment Variable in Netlify**
- In Netlify dashboard, go to "Site settings" → "Environment variables"
- Click "Add a variable"
- Key: `VITE_GEMINI_API_KEY`
- Value: Your actual Gemini API key
- Click "Save"
- Trigger new deploy (deploys menu → "Trigger deploy" → "Deploy site")

**6. Access on Your Phone**
- You'll get a URL like: `https://beau-ai-companion.netlify.app`
- Open in Safari (iOS) or Chrome (Android)
- Tap "Share" → "Add to Home Screen"
- Now it works like a native app!

---

## 🚀 Option 2: Vercel (Alternative to Netlify)

Same benefits as Netlify, slightly different interface:

**Steps:**
1. Go to https://vercel.com
2. Import your GitHub repository
3. Framework: Detect automatically (Vite)
4. Add environment variable: `VITE_GEMINI_API_KEY`
5. Deploy!

---

## 🚀 Option 3: Use Replit (EASIEST - No GitHub Needed)

### Perfect for Quick Testing

**Steps:**
1. Go to https://replit.com
2. Click "Create Repl"
3. Choose "Import from GitHub" OR "Upload files"
4. Upload your beau-enhanced folder
5. In Secrets tab (left sidebar, lock icon):
   - Key: `VITE_GEMINI_API_KEY`
   - Value: Your actual API key
6. Click "Run"
7. You'll get a URL to access on your phone

**Mobile Access:**
- The URL will be like: `https://beau-ai-companion.yourname.repl.co`
- Works on any phone browser
- Can add to home screen

---

## 🚀 Option 4: Local Testing on Phone (WiFi Required)

### For Development/Testing Only

**On Your Computer:**
```bash
cd beau-enhanced
npm install
npm run dev -- --host
```

This will show something like:
```
Local:   http://localhost:5173
Network: http://192.168.1.XXX:5173
```

**On Your Phone:**
- Connect to SAME WiFi as your computer
- Open browser and go to the Network URL
- Works, but only while your computer is running

---

## 📱 Phone Optimization Tips

### For iOS (Safari):
1. **Allow Microphone Access:**
   - Settings → Safari → Microphone → Ask
   - When app asks, tap "Allow"

2. **Add to Home Screen:**
   - In Safari, tap Share button
   - Scroll down, tap "Add to Home Screen"
   - Name it "Beau Companion"
   - Tap "Add"

3. **Prevent Auto-Lock During Use:**
   - Settings → Display & Brightness → Auto-Lock → Never (while driving)
   - Or use a car mount with charging

### For Android (Chrome):
1. **Allow Microphone Access:**
   - Chrome will prompt when app loads
   - Tap "Allow"

2. **Add to Home Screen:**
   - In Chrome, tap menu (3 dots)
   - Tap "Add to Home screen"
   - Name it "Beau Companion"
   - Tap "Add"

3. **Keep Screen On:**
   - Settings → Display → Screen timeout → 30 minutes
   - Or use car mount with charging

---

## 🔒 Security Best Practices

### ⚠️ IMPORTANT: Protect Your API Key

**DO:**
- ✅ Use environment variables (never hardcode)
- ✅ Keep .env.local in .gitignore
- ✅ Use Netlify/Vercel environment variables for deployment
- ✅ Regenerate key if accidentally exposed

**DON'T:**
- ❌ Commit API keys to GitHub
- ❌ Share your deployed URL publicly if key is exposed
- ❌ Post screenshots showing your API key

### Free Tier Limits (Gemini API)
- 60 requests per minute
- Should be plenty for personal use
- Monitor usage at https://aistudio.google.com

---

## 🚗 In-Vehicle Setup Recommendations

### Phone Mount:
- Dashboard or windshield mount
- Must allow camera to face road
- Should be stable (avoid vibration)

### Charging:
- Always use car charger (this app drains battery)
- USB-C or Lightning cable
- Minimum 2.4A output

### Audio:
- Bluetooth to car speakers (best option)
- Car's built-in speakers via aux
- Phone speaker (backup only)

### Camera Setup:
- **Road Camera:** Phone's back camera facing forward
- **Cabin Camera (optional):** Second phone/tablet facing driver

---

## 🐛 Troubleshooting

### "Microphone not working"
- Check browser permissions
- iOS: Settings → Safari → Microphone
- Android: Chrome → Site settings → Microphone
- Try reloading the page

### "API key error"
- Check environment variable name: `VITE_GEMINI_API_KEY`
- Verify key is correct (no extra spaces)
- Redeploy after adding key

### "Camera not loading"
- Grant camera permissions in browser
- Some phones require HTTPS (use Netlify/Vercel)
- Try reloading page

### "Audio choppy or cutting out"
- Poor WiFi/cellular connection
- Close other apps
- Restart phone
- Use stronger internet connection

### "App crashes on long drives"
- Clear browser cache
- Restart app every 2-3 hours
- Update to latest iOS/Android

---

## 📊 Recommended Deployment Method by Use Case

| Your Situation | Best Option | Why |
|----------------|-------------|-----|
| Need it working in 10 minutes | Replit | No setup, just upload and run |
| Want permanent solution | Netlify | Professional, fast, reliable |
| Already use GitHub | Vercel or Netlify | Seamless integration |
| Testing/development | Local (WiFi) | Fastest iteration |
| Want custom domain | Netlify or Vercel | Free custom domains |

---

## 🎯 Quick Start Recommendation

**For most users, I recommend:**

1. **Replit for immediate testing** (10 minutes)
   - Upload files
   - Add API key to Secrets
   - Test on phone via provided URL

2. **Netlify for permanent use** (30 minutes)
   - Push to GitHub
   - Deploy to Netlify
   - Add to phone home screen
   - Use daily for territory work

---

## 💡 Pro Tips

### Data Usage:
- Voice AI uses ~1-2 MB per minute
- Video recording uses ~5-10 MB per minute
- Consider unlimited data plan for heavy use

### Battery Life:
- This app is intensive (camera + microphone + AI)
- Always use car charger
- Consider battery pack for breaks

### Privacy:
- Recordings stay on your phone
- Export to cloud only when you choose
- Clear old logs weekly to free space

### Content Creation:
- Record 30-second clips (easier to edit)
- Flag moments immediately (memory fades)
- Review and export at end of day
- Keep phone charged for full day of logging

---

## 📞 Need Help?

If you run into issues:
1. Check this guide's troubleshooting section
2. Verify API key is correct
3. Try in incognito/private browser mode
4. Check browser console for errors (F12 on desktop)

---

## 🎬 You're Ready!

Once deployed, you'll have:
- ✅ Hands-free AI companion on your phone
- ✅ Works while driving through your territory
- ✅ Records insights for podcast content
- ✅ Helps with safety and fatigue monitoring
- ✅ Accessible anywhere via URL

**Laissez les bon temps rouler, cher!** 🛣️📱
