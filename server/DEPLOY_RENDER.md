# ☁️ คู่มือ Deploy Backend ไป Render

Render เป็น Cloud Platform ที่ใช้งานง่าย มี Free Tier สำหรับ Web Service และ PostgreSQL

---

## ⚠️ ข้อควรระวังเรื่อง Database

เนื่องจากเราใช้ **SQLite** (`dev.db`):
- บน Render (Free Tier), **ข้อมูลจะหายไป** ทุกครั้งที่ Server restart หรือ deploy ใหม่ (เพราะระบบไม่ได้เก็บไฟล์ถาวร)
- **แนะนำ:** สำหรับ Production ควรเปลี่ยนไปใช้ **PostgreSQL** (Render มีให้ใช้ฟรี)

ในคู่มือนี้จะสอนวิธี **Setting แบบใช้ PostgreSQL** เพื่อให้ข้อมูลไม่หาย

---

## Step 1: Push Code to GitHub

เนื่องจากเราแก้ไข Config เป็น PostgreSQL แล้ว ให้ทำการ Push code ขึ้น GitHub:

```bash
git add .
git commit -m "Switch to PostgreSQL for Render"
git push
```

---

## Step 2: สร้าง Database บน Render

1. สมัคร/Login ที่ [render.com](https://render.com)
2. คลิก **New +** -> **PostgreSQL**
3. ตั้งชื่อตัวอย่าง: `gold-rush-db`
4. **Instance Type:** เลือก **Free**
5. คลิก **Create Database**
6. เมื่อสร้างเสร็จ รอสักครู่... ให้ก๊อปปี้ **Internal Database URL** เก็บไว้ (เราจะใช้ใน Web Service)
   * หน้าตาประมาณ: `postgres://user:pass@hostname:5432/dbname`

---

## Step 3: สร้าง Web Service

1. คลิก **New +** -> **Web Service**
2. เลือก **Build and deploy from a Git repository**
3. เลือก Repo `mining` ของคุณ
4. ตั้งค่าดังนี้:
   - **Name:** `gold-rush-api` (หรือชื่ออื่นตามชอบ)
   - **Region:** Singapore (ใกล้ไทยสุด)
   - **Root Directory:** `server`  <-- **สำคัญมาก**
   - **Environment:** Node
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `npm run start`
   - **Instance Type:** Free

5. เลื่อนลงมาที่ **Environment Variables** กด **Add Environment Variable**:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | (วาง Internal Database URL จาก Step 2) |
| `JWT_SECRET` | (ตั้งรหัสลับอะไรก็ได้ ยาวๆ) |
| `CORS_ORIGIN` | `*` (หรือ URL ของ Frontend ถ้า deploy แล้ว) |
| `scrypt_n` | `16384` (ใส่ไว้แก้ปัญหา scrypt/bcrypt บาางครั้ง) |

6. คลิก **Create Web Service**

---

## Step 4: Setup Database Table

เมื่อ Web Service เริ่มทำงาน (Deploy ครั้งแรกอาจจะ failed หรือ database ยังไม่ถูกสร้างตาราง) เราต้องสั่งสร้างตารางก่อน

1. ในหน้า Web Service ไปที่ tab **Shell** (ด้านซ้าย)
2. รอจน connect ได้ (อาจต้องรอ deploy status เป็น Live หรือ failed ที่ build ผ่านแล้ว)
3. พิมพ์คำสั่ง:
   ```bash
   npx prisma db push
   ```
4. พิมพ์คำสั่งเพื่อสร้าง Admin (seed):
   ```bash
   npm run db:seed
   ```

---

## Step 5: ทดสอบ

ไปที่ URL ของ Web Service (มุมบนซ้าย เช่น `https://gold-rush-api.onrender.com`)
ลองเข้า: `https://gold-rush-api.onrender.com/api/health`
ควรได้ JSON response: `{"status":"ok", ...}`

---

## 📱 เชื่อมต่อ Frontend

1. กลับไปแก้ Frontend (`d:\AI\oil-mining`)
2. ถ้า Deploy Frontend บน Vercel:
   - ไปที่ Settings -> Environment Variables
   - แก้ `VITE_API_URL` เป็น URL ของ Render (เช่น `https://gold-rush-api.onrender.com/api`)
   - Redeploy Frontend

---

## หมายเหตุ
- **Free Tier** ของ Render จะ "Sleep" ถ้าไม่มีคนใช้งานเป็นเวลา 15 นาที เมื่อมีคนเข้าใหม่อาจจะต้องรอ 30-60 วินาทีในการตื่น (Cold Start)
