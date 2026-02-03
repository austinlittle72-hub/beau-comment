# 🚀 Deploying Beau to communitycarecrew.site

## Quick Deploy Guide for Your Domain

Since you're hosting on **communitycarecrew.site**, here's exactly what you need to do:

---

## 📋 Prerequisites

1. **Google Gemini API Key** (FREE)
   - Go to: https://aistudio.google.com/apikey
   - Click "Create API Key"
   - Copy the key (starts with `AIzaSy...`)

2. **Access to communitycarecrew.site hosting**
   - cPanel, FTP, or whatever control panel you use
   - Or if using Netlify/Vercel with custom domain

---

## 🎯 Option 1: Deploy to Netlify with Your Domain (RECOMMENDED)

### Why This is Best:
- ✅ Free SSL certificate (HTTPS - required for camera/mic)
- ✅ Fast global CDN
- ✅ Easy updates via GitHub
- ✅ Automatic deployments
- ✅ Environment variable management

### Steps:

**1. Prepare Your Code**
```bash
# Unzip beau-enhanced-final.zip
cd beau-enhanced-final

# The API key line is ALREADY CORRECT on line 66:
# const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });
# No changes needed!
```

**2. Push to GitHub**
```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Beau AI Road Companion - Initial Deploy"

# Create new repo on GitHub: https://github.com/new
# Name it: beau-ai-companion

# Connect and push
git remote add origin https://github.com/YOUR_USERNAME/beau-ai-companion.git
git branch -M main
git push -u origin main
```

**3. Deploy to Netlify**
- Go to https://app.netlify.com
- Click "Add new site" → "Import an existing project"
- Choose GitHub → Select your `beau-ai-companion` repository
- **Build settings:**
  - Build command: `npm run build`
  - Publish directory: `dist`
- Click "Deploy site"

**4. Add Your API Key**
- In Netlify dashboard → "Site settings" → "Environment variables"
- Click "Add a variable"
- **Key:** `VITE_GEMINI_API_KEY`
- **Value:** Your actual Gemini API key from step 1
- Click "Save"
- Go to "Deploys" → "Trigger deploy" → "Deploy site"

**5. Connect Your Custom Domain**
- In Netlify → "Domain management" → "Add custom domain"
- Enter: `beau.communitycarecrew.site` (or whatever subdomain you want)
- Follow DNS instructions:

**If your domain is with:**
- **Namecheap/GoDaddy/Other:** Add CNAME record
  - Host: `beau` (or `@` for root domain)
  - Points to: `your-site-name.netlify.app`
  - TTL: Automatic

- **Cloudflare:** Add CNAME record (same as above)

**6. Wait for SSL Certificate**
- Netlify auto-provisions SSL (5-10 minutes)
- Your app will be live at: `https://beau.communitycarecrew.site`

---

## 🎯 Option 2: Deploy to Vercel with Your Domain

Very similar to Netlify:

**Steps:**
1. Push code to GitHub (same as above)
2. Go to https://vercel.com
3. Import your repository
4. Add environment variable: `VITE_GEMINI_API_KEY`
5. Deploy
6. Add custom domain in Vercel settings
7. Update DNS with CNAME record

---

## 🎯 Option 3: Traditional Web Host (cPanel/FTP)

⚠️ **Important:** Your server MUST support HTTPS for camera/microphone access.

### If You Have HTTPS Already:

**1. Build the App Locally**
```bash
cd beau-enhanced-final
npm install
npm run build
```

**2. Handle API Key**
You have two options:

**Option A: Hardcode (NOT RECOMMENDED - security risk)**
Edit `App.tsx` line 66:
```javascript
const ai = new GoogleGenAI({ apiKey: 'YOUR_ACTUAL_API_KEY_HERE' });
```
Then rebuild: `npm run build`

**Option B: Use a serverless function (RECOMMENDED)**
Create a simple PHP/Node backend that stores the API key server-side and proxies requests.

**3. Upload to Server**
- Upload everything in the `dist` folder to your server
- If using subdomain: Upload to `/public_html/beau/`
- If using root: Upload to `/public_html/`

**4. Configure Domain**
- Point `beau.communitycarecrew.site` to the upload directory
- Ensure HTTPS is enabled (required!)

---

## 🎯 Option 4: Use Existing Community Care Crew Infrastructure

If you already have communitycarecrew.site running on Netlify/Vercel:

**1. Add Beau as a Route**
- Keep it in same repository
- Build outputs to `/beau` subdirectory
- Access at: `communitycarecrew.site/beau`

**2. Or Create Subdomain**
- Deploy Beau as separate Netlify site
- Configure: `beau.communitycarecrew.site`
- Keeps it isolated from main site

---

## 📱 Accessing on Your Phone

Once deployed at `https://beau.communitycarecrew.site`:

### iPhone (Safari):
1. Open Safari, go to your URL
2. Tap Share button → "Add to Home Screen"
3. Name it "Beau Companion"
4. Tap "Add"
5. Now appears as app icon on home screen!

### Android (Chrome):
1. Open Chrome, go to your URL
2. Tap menu (⋮) → "Add to Home screen"
3. Name it "Beau Companion"
4. Tap "Add"
5. App icon appears on home screen!

### Grant Permissions:
When you first open the app, it will ask for:
- ✅ Microphone access - Tap "Allow"
- ✅ Camera access - Tap "Allow"

---

## 🔍 Verifying Deployment

### Test Checklist:
1. ✅ App loads at your domain
2. ✅ No console errors (F12 → Console)
3. ✅ Can select personality (Beau/Brooklyn/Bose)
4. ✅ "Connect" button appears
5. ✅ Microphone prompt appears when clicking Connect
6. ✅ AI responds to your voice
7. ✅ Camera feed shows road view
8. ✅ Can log observations

---

## 🐛 Troubleshooting

### "API key not working"
**Check:**
- Environment variable is named exactly: `VITE_GEMINI_API_KEY`
- No extra spaces in the key
- Redeployed after adding the variable
- Key is valid at https://aistudio.google.com/apikey

### "Microphone/Camera not working"
**Check:**
- URL starts with `https://` (not `http://`)
- Browser permissions granted
- Not using incognito/private mode
- Try different browser

### "Build failed"
**Check:**
- All dependencies installed: `npm install`
- Node version 16+ 
- Check build logs for specific errors

### "App loads but Connect button doesn't work"
**Check:**
- Open browser console (F12)
- Look for API key error
- Verify Gemini API key is valid
- Check if free tier quota exceeded

---

## 🎨 Customization Ideas

Once deployed, you can customize:

### Branding:
- Update `index.html` title
- Change colors in components (search for `orange-600` to change accent color)
- Add your Community Care Crew logo

### Features:
- Add more retail chains to constants.tsx
- Create custom tags for your territory
- Adjust safety check intervals

### Personalities:
- Tweak Beau/Brooklyn/Bose in constants.tsx
- Add new personalities
- Adjust voice selection

---

## 📊 Recommended Setup

**Subdomain Structure:**
```
communitycarecrew.site          → Main Community Care Crew site
beau.communitycarecrew.site     → Beau AI Companion (this app)
tools.communitycarecrew.site    → Other tools you build
```

**Why Subdomain:**
- Keeps apps organized
- Easy to manage separately
- Can deploy from different repos
- Professional structure

---

## 🚀 You're Ready to Roll!

**Your deployment URL will be:**
```
https://beau.communitycarecrew.site
```

**Next Steps:**
1. Get your Gemini API key
2. Push to GitHub
3. Deploy to Netlify
4. Add custom domain
5. Add environment variable
6. Open on phone
7. Add to home screen
8. Mount in vehicle
9. Start your next 1000-mile week!

**Laissez les bon temps rouler, cher!** 🛣️
