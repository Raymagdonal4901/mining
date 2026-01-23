# Deploying Frontend to Vercel

## Prerequisites
- You have pushed your latest code to GitHub.
- You have your **Render Backend URL** ready (e.g., `https://oil-mining.onrender.com`).

## Step 1: Import Project
1. Go to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New..."** -> **"Project"**.
3. Import your GitHub repository (`oil-mining`).

## Step 2: Configure Project
1. **Framework Preset**: Select **Vite**.
2. **Root Directory**: Leave as default (`./`), since your frontend is in the root.
3. **Build & Output Settings**:
   - Build Command: `npm run build`
   - Output Directory: `dist` (Vite's default)

## Step 3: Environment Variables
1. Expand the **"Environment Variables"** section.
2. Add the following variable:
   - **Name**: `VITE_API_URL`
   - **Value**: `[YOUR_RENDER_BACKEND_URL]/api`
     - *Example*: `https://oil-mining.onrender.com/api`
     - **IMPORTANT**: Do not forget the `/api` suffix!

## Step 4: Deploy
1. Click **"Deploy"**.
2. Wait for the build to complete.
3. Once finished, you will get a generic Vercel domain (e.g., `https://oil-mining.vercel.app`).

## Step 5: Connect Backend to Frontend (CORS)
Now that you have your Frontend URL, you need to tell the Backend to allow requests from it.

1. Go back to your **Render Dashboard**.
2. Select your `oil-mining` Web Service.
3. Go to **"Environment"**.
4. Find the `CORS_ORIGIN` variable.
5. Click **"Edit"** and paste your **Vercel Frontend URL** (e.g., `https://oil-mining.vercel.app`).
   - *Note*: No trailing slash needed.
6. Click **"Save Changes"**. Render will automatically restart the service.

## Verification
1. Open your Vercel URL.
2. Try to **Log In** (Use the admin account: `ray` / `ray`).
   - *If Login fails immediately check the Network tab in Developer Tools (F12).*
3. If successful, you are fully live!
