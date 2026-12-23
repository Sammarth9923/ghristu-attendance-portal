# Deploy GHRISTU Next.js Portal (\$0 Free Forever — Vercel + Turso Cloud SQLite)

Your **GHRISTU Attendance Portal** is now a full **Next.js 15 (App Router)** app powered by **Turso Cloud SQLite (`@libsql/client`)** and configured for **Vercel Mumbai (`bom1`)** — **24/7 online, \$0/month, no credit card required, works even when your PC is turned off!**

---

## Step 1: Create Your Free Turso Cloud SQLite Database (1 min)
1. Go to **[turso.tech](https://turso.tech)** and sign in with GitHub (Free tier — no card required).
2. Click **Create Database**:
   - Name: `ghristu-attendance`
   - Location: **Mumbai (`bom`)** *(fastest for Pune!)*
3. Click your database → copy:
   - **`TURSO_DATABASE_URL`** *(starts with `libsql://...`)*
   - Click **Create Token** → copy **`TURSO_AUTH_TOKEN`**

## Step 2: Push This Folder to GitHub
Open PowerShell inside this folder:
```powershell
cd C:\Users\wadin\.gemini\antigravity\scratch\ghristu-nextjs
git init
git add .
git commit -m "GHRISTU Attendance Portal (Next.js 15 + Turso + Vercel)"
git branch -M main
git remote add origin https://github.com/Sammarth9923/ghristu-attendance-portal.git
git push -f -u origin main
```
*(Your `.env*`, local `.sqlite` file, `.session_secret`, and `data/ghristu_backup.json` are automatically ignored via `.gitignore`.)*

## Step 3: Deploy Free on Vercel (1 min)
1. Go to **[vercel.com](https://vercel.com)** and sign in with GitHub.
2. Click **Add New → Project** → select **`ghristu-attendance-portal`**.
3. Open **Environment Variables** and add these **4 values**:
   - `TURSO_DATABASE_URL` = *(your Turso `libsql://...` URL)*
   - `TURSO_AUTH_TOKEN` = *(your Turso auth token)*
   - `SESSION_SECRET` = *(any random 32+ character string)*
   - `BOOTSTRAP_ADMINS_JSON` =
     ```json
     [{"username":"Samarth1","password":"<YOUR_SAMARTH_PASSWORD>","name":"Samarth Wadinkar","role":"supreme_admin","roleTitle":"Supreme Administrator","badge":"Supreme Admin 👑"},{"username":"SHITAL001","password":"<YOUR_SHITAL_PASSWORD>","name":"Shital Lohar","role":"supreme_admin","roleTitle":"Supreme Administrator","badge":"Supreme Admin 👑"}]
     ```
4. Click **Deploy**!
   - Vercel gives you a **permanent 24/7 URL** like `https://ghristu-attendance-portal.vercel.app`!

## Step 4: Restore All 435 Students in 1 Click
1. Open your new **Vercel HTTPS URL** and sign in as **`Samarth1`**.
2. Go to **SQL Database Engine** → click **Restore Backup**.
3. Select:
   ```text
   C:\Users\wadin\.gemini\antigravity\scratch\ghristu-nextjs\data\ghristu_backup.json
   ```
4. All **435 students (`FA1`–`FA7`)**, **17 subjects**, **teachers**, **attendance sessions**, and **encrypted Supreme Admin accounts** restore instantly into **Turso Cloud SQLite**!

---

## Local Development
```powershell
cd C:\Users\wadin\.gemini\antigravity\scratch\ghristu-nextjs
npm run dev
```
Without `TURSO_DATABASE_URL`, it automatically uses `data/college_attendance.sqlite` on your PC!
