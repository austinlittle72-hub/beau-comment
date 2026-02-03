# 🔧 Troubleshooting Blank Screen Issue

## The Problem
You're seeing a blank/black screen at communitycarecrew.site

## Most Common Causes & Fixes

### 1. Missing API Key (MOST LIKELY)
**Symptom:** Blank screen, no errors visible
**Fix:**
```bash
# In your Netlify dashboard:
1. Go to Site settings → Environment variables
2. Add variable:
   - Key: VITE_GEMINI_API_KEY
   - Value: Your actual Gemini API key (starts with AIzaSy...)
3. Redeploy: Deploys → Trigger deploy → Deploy site
```

### 2. Build Error
**Check build logs in Netlify:**
- Look for "Build failed" or error messages
- Common issues:
  - Missing dependencies
  - TypeScript errors
  - Import/export problems

**Fix:**
```bash
# Test locally first:
npm install
npm run build

# If it works locally, push to GitHub
git add .
git commit -m "Fix build"
git push
```

### 3. Incorrect Environment Variable Name
**The variable MUST be:** `VITE_GEMINI_API_KEY`
- NOT `GEMINI_API_KEY`
- NOT `API_KEY`
- NOT `VITE_API_KEY`

Vite requires the `VITE_` prefix!

### 4. Wrong Build Settings
**In Netlify, check these settings:**
- Build command: `npm run build`
- Publish directory: `dist`
- Node version: 18.x or higher

### 5. Missing Files
**Make sure you uploaded:**
- All component files (Sidebar.tsx, MainDisplay.tsx, Header.tsx, FatigueAlert.tsx, CameraFeed.tsx)
- services/audioUtils.ts
- All other .tsx/.ts files

---

## Quick Diagnostic Steps

### Step 1: Check Browser Console
1. Open the site
2. Press F12 (or right-click → Inspect)
3. Go to "Console" tab
4. Look for errors (red text)

**Common errors and fixes:**

**"Failed to fetch"** or **"Network error"**
→ API key is wrong or missing

**"Cannot find module"** or **"Import error"**
→ Missing files or wrong paths

**"Refused to connect"** or **"CORS error"**
→ API configuration issue

### Step 2: Check Netlify Deploy Log
1. Go to Netlify dashboard
2. Click "Deploys"
3. Click on latest deploy
4. Scroll through the log

**Look for:**
- ✅ "Build succeeded" - good!
- ❌ "Build failed" - need to fix errors
- ⚠️ Warnings about missing dependencies

### Step 3: Test Locally First
```bash
cd beau-enhanced-final

# Create .env.local with your API key
echo "VITE_GEMINI_API_KEY=AIzaSy_your_actual_key_here" > .env.local

# Install and build
npm install
npm run dev

# Open http://localhost:5173
# Does it work? If yes, the issue is deployment-related
# If no, there's a code issue
```

---

## Step-by-Step Fix Guide

### Fix #1: Add API Key to Netlify
1. Get your Gemini API key from https://aistudio.google.com/apikey
2. Go to Netlify dashboard
3. Click on your site
4. Go to "Site settings"
5. Click "Environment variables" in left menu
6. Click "Add a variable"
7. Enter:
   - **Key:** `VITE_GEMINI_API_KEY` (exactly this!)
   - **Value:** Your actual API key
8. Click "Create variable"
9. Go to "Deploys" tab
10. Click "Trigger deploy" → "Deploy site"
11. Wait 2-3 minutes
12. Refresh your site

### Fix #2: Use Updated App.tsx
I've created an improved App.tsx with:
- Better error messages
- API key validation
- Helpful troubleshooting info displayed on screen

**Replace your App.tsx with App-FIXED.tsx:**
```bash
# In your project folder:
mv App.tsx App-OLD.tsx
mv App-FIXED.tsx App.tsx

# Commit and push
git add .
git commit -m "Fix: Add error handling to App.tsx"
git push
```

### Fix #3: Verify File Structure
Your project should look like this:
```
beau-enhanced-final/
├── components/
│   ├── CameraFeed.tsx
│   ├── FatigueAlert.tsx
│   ├── Header.tsx
│   ├── MainDisplay.tsx
│   └── Sidebar.tsx
├── services/
│   └── audioUtils.ts
├── App.tsx (use App-FIXED.tsx)
├── constants.tsx
├── types.ts
├── index.tsx
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.local (local only - not in GitHub!)
```

### Fix #4: Check Package.json
Should have these dependencies:
```json
{
  "dependencies": {
    "@google/genai": "^1.39.0",
    "react": "^19.2.4",
    "react-dom": "^19.2.4"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@vitejs/plugin-react": "^5.0.0",
    "typescript": "~5.8.2",
    "vite": "^6.2.0"
  }
}
```

---

## After Fixing - What You Should See

### On First Load:
1. Dark blue/slate background
2. "Beau - AI Road Companion" header at top
3. Personality selector (Beau, Brooklyn, Bose)
4. Large "CONNECT" button
5. Sidebar with search and "Observations" section
6. Main area with camera placeholder
7. Orange microphone icon in bottom-right

### If API Key is Missing:
You'll see a red error banner at top saying:
"⚠️ Gemini API Key not configured. Please add VITE_GEMINI_API_KEY to your environment variables."

### When Working Correctly:
1. Click "CONNECT"
2. Browser asks for microphone permission
3. Button changes to "DISCONNECT" with green indicator
4. You can talk and AI responds

---

## Still Not Working?

### Option 1: Start Fresh with Replit
Fastest way to test if the code works:
1. Go to https://replit.com
2. Create new Repl
3. Upload all files
4. Add Secret: `VITE_GEMINI_API_KEY` = your API key
5. Click Run
6. You'll get a working URL instantly

### Option 2: Try Vercel Instead of Netlify
Sometimes a different platform works better:
1. Go to https://vercel.com
2. Import from GitHub
3. Add environment variable
4. Deploy
5. Add custom domain

### Option 3: Local Development First
Get it working on your computer:
1. Install Node.js from nodejs.org
2. Open terminal/command prompt
3. Navigate to project folder
4. Run commands above
5. Once working locally, deploy to web

---

## Common Mistakes to Avoid

❌ **Wrong:** `GEMINI_API_KEY` in Netlify
✅ **Right:** `VITE_GEMINI_API_KEY`

❌ **Wrong:** API key in code (security risk!)
✅ **Right:** API key in environment variables

❌ **Wrong:** Build directory set to `/` or `/public`
✅ **Right:** Build directory set to `dist`

❌ **Wrong:** Committing .env.local to GitHub
✅ **Right:** .env.local in .gitignore

❌ **Wrong:** Using old/cached build
✅ **Right:** Trigger fresh deploy after changes

---

## Need More Help?

### Check These:
1. **Netlify Status:** https://www.netlifystatus.com
2. **API Status:** https://status.cloud.google.com
3. **Browser Compatibility:** Use latest Chrome/Safari/Edge

### Debug Info to Share:
If asking for help, provide:
- Browser console errors (F12 → Console)
- Netlify deploy log (last 50 lines)
- Whether it works locally
- Screenshot of Netlify environment variables (hide values!)

---

## Success Checklist

Before going live, verify:
- [ ] API key added to Netlify as `VITE_GEMINI_API_KEY`
- [ ] Fresh deploy triggered after adding key
- [ ] No errors in browser console
- [ ] No errors in Netlify deploy log
- [ ] Site loads with dark blue background and header
- [ ] "CONNECT" button is visible
- [ ] Can select different personalities
- [ ] Site is HTTPS (required for camera/mic)

Once all checked ✅, you're ready to roll! 🛣️
