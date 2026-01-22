# 🚂 คู่มือ Deploy Backend ไป Railway

## Railway คืออะไร?
Railway เป็น Platform-as-a-Service (PaaS) ที่ใช้ deploy Node.js apps ได้ง่าย รองรับ SQLite และ PostgreSQL

---

## Step 1: เตรียม Project

### 1.1 สร้างไฟล์ที่จำเป็น

ต้องสร้างไฟล์เพิ่มเติมใน `server/`:

#### สร้าง `.gitignore`
```
node_modules/
dist/
prisma/*.db
prisma/*.db-journal
.env
```

#### สร้าง `Procfile`
```
web: npm run start
```

#### สร้าง `.env.example`
```
PORT=3001
JWT_SECRET=your-secret-key-here
CORS_ORIGIN=https://your-frontend-domain.vercel.app
DATABASE_URL="file:./prod.db"
```

---

## Step 2: สมัครและตั้งค่า Railway

### 2.1 สมัครบัญชี
1. ไปที่ [railway.app](https://railway.app)
2. คลิก "Login" → เลือก Login with GitHub
3. อนุญาต Railway เข้าถึง GitHub

### 2.2 สร้าง Project ใหม่
1. คลิก **"New Project"**
2. เลือก **"Deploy from GitHub repo"**
3. เลือก repository ของคุณ (ถ้ายังไม่มีให้ push โค้ดขึ้น GitHub ก่อน)

---

## Step 3: ตั้งค่า Railway

### 3.1 ตั้ง Root Directory
เนื่องจาก Backend อยู่ใน subfolder `server/`:
1. ไปที่ **Settings** → **Service**
2. ตั้ง **Root Directory** เป็น `server`

### 3.2 ตั้ง Environment Variables
ไปที่ **Variables** tab แล้วเพิ่ม:

| Variable | Value |
|----------|-------|
| `PORT` | `3001` (Railway จะ override เป็น dynamic port) |
| `JWT_SECRET` | `your-super-secret-key-change-this` |
| `CORS_ORIGIN` | `https://your-app.vercel.app` |
| `DATABASE_URL` | `file:./prod.db` |

### 3.3 ตั้ง Build Command
ไปที่ **Deploy** → **Settings**:
- **Build Command**: `npm install && npx prisma db push && npm run build`
- **Start Command**: `npm run start`

---

## Step 4: Push to GitHub

```bash
# ถ้ายังไม่ได้ init git
cd d:\AI\oil-mining
git init
git add .
git commit -m "Initial commit with backend"

# เชื่อมกับ GitHub repo
git remote add origin https://github.com/YOUR_USERNAME/oil-mining.git
git push -u origin main
```

---

## Step 5: Deploy!

หลัง push ไป GitHub:
1. Railway จะ auto-detect และเริ่ม build
2. ดู logs ที่ **Deployments** tab
3. รอจน deploy สำเร็จ (ประมาณ 2-3 นาที)

### ได้ URL แล้ว!
Railway จะให้ URL เช่น: `https://oil-mining-api-production.up.railway.app`

---

## Step 6: ทดสอบ API

```bash
# Health check
curl https://YOUR-RAILWAY-URL.up.railway.app/api/health

# ควรได้: {"status":"ok","time":"..."}
```

---

## Step 7: Update Frontend

เปลี่ยน Frontend ให้ใช้ Railway URL:

### สร้าง `.env` ใน root project
```
VITE_API_URL=https://YOUR-RAILWAY-URL.up.railway.app/api
```

### หรือแก้ใน `services/api.ts`
```typescript
const API_BASE = 'https://YOUR-RAILWAY-URL.up.railway.app/api';
```

---

## ⚠️ หมายเหตุสำคัญ

### SQLite บน Railway
SQLite ใช้งานได้บน Railway แต่มีข้อจำกัด:
- **ข้อมูลจะหายถ้า redeploy** (เพราะ Railway ใช้ ephemeral storage)
- สำหรับ production จริงๆ แนะนำใช้ **PostgreSQL** บน Railway แทน

### เปลี่ยนเป็น PostgreSQL (Optional)
1. ใน Railway คลิก **"Add Service"** → **PostgreSQL**
2. Copy `DATABASE_URL` จาก PostgreSQL service
3. แก้ `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```
4. Redeploy

---

## 📱 Deploy Frontend ไป Vercel

1. ไปที่ [vercel.com](https://vercel.com)
2. Import GitHub repo
3. ตั้ง **Root Directory** เป็น `.` (root)
4. เพิ่ม Environment Variable:
   - `VITE_API_URL` = `https://YOUR-RAILWAY-URL.up.railway.app/api`
5. Deploy!

---

## สรุป URLs

| Service | URL |
|---------|-----|
| Backend (Railway) | `https://xxx.up.railway.app` |
| Frontend (Vercel) | `https://xxx.vercel.app` |

---

## ❓ ติดปัญหา?

### Build Failed
- ดู logs ใน Railway Deployments
- ตรวจสอบ `package.json` มี `build` script หรือไม่

### CORS Error
- ตรวจสอบ `CORS_ORIGIN` ตรงกับ Vercel URL

### Database Error
- รัน `npx prisma db push` ใหม่บน Railway
