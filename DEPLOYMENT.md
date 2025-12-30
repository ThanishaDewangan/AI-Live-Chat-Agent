# Deployment Guide

This guide covers deploying both the backend and frontend to production.

## Prerequisites

- GitHub account
- Accounts on deployment platforms:
  - **Backend**: Render (recommended) or Railway
  - **Frontend**: Vercel (recommended) or Netlify

## Step 1: Push Code to GitHub

1. Create a new repository on GitHub (e.g., `spur-ai-chat`)

2. Push your code:
```bash
git add .
git commit -m "Initial commit: Spur AI Live Chat Agent"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/spur-ai-chat.git
git push -u origin main
```

## Step 2: Deploy Backend (Render)

### Option A: Render (Recommended - Free Tier Available)

1. Go to [Render](https://render.com/) and sign up/login

2. Click **"New +"** → **"Web Service"**

3. Connect your GitHub repository

4. Configure the service:
   - **Name**: `spur-chat-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build && npm run migrate`
   - **Start Command**: `npm start`
   - **Plan**: Free (or paid if you prefer)

5. Add Environment Variables:
   - `GROQ_API_KEY` = your Groq API key
   - `PORT` = (leave empty, Render sets this automatically)
   - `DATABASE_PATH` = `/opt/render/project/src/chat.db` (or use Render's persistent disk)
   - `NODE_ENV` = `production`

6. Click **"Create Web Service"**

7. Wait for deployment (5-10 minutes)

8. Copy your backend URL (e.g., `https://spur-chat-backend.onrender.com`)

### Option B: Railway

1. Go to [Railway](https://railway.app/) and sign up/login

2. Click **"New Project"** → **"Deploy from GitHub repo"**

3. Select your repository

4. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npm run build && npm run migrate`
   - **Start Command**: `npm start`

5. Add Environment Variables (same as Render)

6. Deploy

## Step 3: Deploy Frontend (Vercel)

### Option A: Vercel (Recommended)

1. Go to [Vercel](https://vercel.com/) and sign up/login

2. Click **"Add New Project"**

3. Import your GitHub repository

4. Configure:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. Add Environment Variable:
   - `VITE_API_URL` = your backend URL (e.g., `https://spur-chat-backend.onrender.com`)

6. Click **"Deploy"**

7. Wait for deployment (2-3 minutes)

8. Your app will be live at `https://your-project.vercel.app`

### Option B: Netlify

1. Go to [Netlify](https://www.netlify.com/) and sign up/login

2. Click **"Add new site"** → **"Import an existing project"**

3. Connect GitHub and select your repository

4. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`

5. Add Environment Variable:
   - `VITE_API_URL` = your backend URL

6. Click **"Deploy site"**

## Step 4: Update Frontend API URL

After deploying the backend, update your frontend's environment variable:

1. In Vercel/Netlify dashboard, go to your project settings
2. Navigate to **Environment Variables**
3. Update `VITE_API_URL` to your backend URL
4. Redeploy the frontend

## Step 5: Test Deployment

1. Visit your frontend URL
2. Try sending a message
3. Check that:
   - Messages are sent successfully
   - AI replies are received
   - Conversation history persists on reload

## Troubleshooting

### Backend Issues

**Database not persisting:**
- On Render free tier, filesystem is ephemeral
- Consider upgrading to paid plan or using external database (PostgreSQL)
- Or use Render's persistent disk feature

**Build fails:**
- Check build logs in Render dashboard
- Ensure all dependencies are in `package.json`
- Verify TypeScript compilation succeeds locally first

**Environment variables not loading:**
- Double-check variable names (case-sensitive)
- Restart the service after adding variables
- Check logs for error messages

### Frontend Issues

**Can't connect to backend:**
- Verify `VITE_API_URL` is set correctly
- Check CORS settings (already configured in backend)
- Ensure backend URL doesn't have trailing slash

**Build fails:**
- Check build logs
- Ensure all dependencies are installed
- Verify Vite configuration is correct

## Alternative: Deploy Both on Same Platform

### Railway (Full Stack)

Railway can deploy both backend and frontend:

1. Create two services in one Railway project:
   - **Backend service**: Root directory `backend`
   - **Frontend service**: Root directory `frontend`

2. Backend will get a URL like `https://backend-production.up.railway.app`
3. Frontend will get a URL like `https://frontend-production.up.railway.app`
4. Set `VITE_API_URL` in frontend to backend URL

## Production Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Environment variables configured
- [ ] CORS allows frontend domain
- [ ] Database migrations run successfully
- [ ] Health check endpoint works (`/health`)
- [ ] Chat functionality works end-to-end
- [ ] Error handling works properly
- [ ] No hardcoded secrets in code

## Cost Estimate

**Free Tier Options:**
- Render: Free tier available (with limitations)
- Railway: $5/month credit (usually enough for small projects)
- Vercel: Free tier available
- Netlify: Free tier available

**Total Cost**: $0-5/month (depending on platform choices)

