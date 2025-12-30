# Quick Deployment Guide

## TL;DR - Fastest Way to Deploy

### 1. Push to GitHub
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Deploy Backend (Render - 5 minutes)

1. Go to https://render.com → Sign up → New Web Service
2. Connect GitHub repo
3. Settings:
   - **Root Directory**: `backend`
   - **Build**: `npm install && npm run build && npm run migrate`
   - **Start**: `npm start`
4. Add env vars:
   - `GROQ_API_KEY` = your key
   - `NODE_ENV` = `production`
5. Deploy → Copy URL (e.g., `https://your-backend.onrender.com`)

### 3. Deploy Frontend (Vercel - 2 minutes)

1. Go to https://vercel.com → Sign up → Add Project
2. Import GitHub repo
3. Settings:
   - **Root Directory**: `frontend`
   - **Framework**: Vite
4. Add env var:
   - `VITE_API_URL` = your backend URL from step 2
5. Deploy → Done!

### 4. Test
Visit your Vercel URL and test the chat!

---

**Total time: ~10 minutes**
**Cost: $0 (free tiers)**

For detailed instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md)

