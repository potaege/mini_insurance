# Mini Insurance

ระบบตัวอย่างร้านขายประกัน ประกอบด้วย React + Vite frontend และ
Node.js + Express + MySQL backend

## โครงสร้างโปรเจกต์

- `frontend/` - หน้าเว็บสำหรับเลือกแผนประกันและสร้างคำสั่งซื้อ
- `backend/` - REST API และ Swagger UI
- `docs/DATABASE.md` - โครงสร้าง MySQL/MariaDB และคำสั่งสร้างตาราง

## ความต้องการ

- Node.js 18 หรือใหม่กว่า
- npm
- MySQL 8 หรือ MariaDB 10.4 หรือใหม่กว่า
- สำหรับ Windows แบบง่าย แนะนำ XAMPP/WAMP หรือ phpMyAdmin

## 1. ติดตั้งฐานข้อมูล

ใช้ migration และ seed ที่จัดเตรียมไว้ในโฟลเดอร์ `backend/migrations`
หลังติดตั้ง backend dependency แล้ว

```sh
cd backend
npm install
npm run db:migrate
npm run db:seed
```

คำสั่งนี้จะ:

- สร้าง database จาก `DB_NAME`
- สร้างตารางตาม [Database Setup](/C:/file_comsi/insurance/docs/DATABASE.md)
- ลบและสร้างใหม่ข้อมูลตาราง domain ใน seed หากรัน `npm run db:seed`
- เพิ่มข้อมูลตัวอย่างภาษาไทยสำหรับ insurers, categories, plans, coverages
  plan coverages และ premium rates

คำสั่งเพิ่มเติม:

```sh
npm run db:fresh
npm run db:seed:no-reset
npm test
```

- `db:fresh`: รัน migration และ reset seed ใหม่
- `db:seed`: reset ตาราง seed แล้วเพิ่มข้อมูลตัวอย่าง
- `db:seed:no-reset`: เพิ่ม seed โดยไม่ล้างข้อมูล

Migration แรกจะ recreate ตารางระบบใน migration นี้ โดยลบตารางเก่าและสร้างใหม่
จึงห้ามรันบนฐานข้อมูล production ที่ยังมีข้อมูลสำคัญโดยไม่ backup

### วิธี A: ใช้ phpMyAdmin

1. Start Apache และ MySQL
2. เปิด `http://localhost/phpmyadmin`
3. สร้าง database ชื่อ `insurance`
   - Character set: `utf8mb4`
   - Collation: `utf8mb4_general_ci`
4. เลือก database `insurance`
5. เปิดแท็บ **SQL**
6. คัดลอกคำสั่ง `CREATE TABLE` จาก `docs/DATABASE.md`
   แล้วรันตามลำดับดังนี้:

   ```text
   insurers
   categories
   coverages
   plans
   plan_coverages
   premium_rates
   orders
   order_plans
   order_plan_insureds
   ```

### วิธี B: ใช้ MySQL CLI

เปิด terminal แล้วเข้าสู่ MySQL:

```sh
mysql -u root -p
```

ใน MySQL shell รันคำสั่งสร้าง database:

```sql
CREATE DATABASE IF NOT EXISTS insurance
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE insurance;
```

จากนั้นใช้ `CREATE TABLE` ทั้งหมดจาก `docs/DATABASE.md` โดยรันตามลำดับ
ด้านบน

## 2. ตั้งค่า backend

เข้าสู่โฟลเดอร์ backend:

```sh
cd backend
npm install
```

ไฟล์ `backend/.env` มีค่าตั้งต้นดังนี้:

```env
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=insurance
DB_CONNECTION_LIMIT=10
```

แก้ `DB_USER`, `DB_PASSWORD` และ `DB_NAME` ให้ตรงกับฐานข้อมูลของเครื่อง
ห้าม commit ค่า password จริง

## 3. รัน backend

```sh
cd backend
npm run dev
```

สำหรับรันแบบปกติโดยไม่มี nodemon:

```sh
npm start
```

Backend เปิดที่:

- API: `http://localhost:3000`
- Health: `http://localhost:3000/api/health`
- Database health: `http://localhost:3000/api/health/database`
- Swagger UI: `http://localhost:3000/api/docs`

ถ้า database ยังไม่เชื่อม ให้ตรวจ `/api/health/database` หรือค่าที่ตั้งใน
`backend/.env`

## 4. ตั้งค่าและรัน frontend

เปิด terminal ใหม่ที่โฟลเดอร์โปรเจกต์หลัก:

```sh
cd frontend
npm install
```

คัดลอกไฟล์ตัวอย่างค่า environment:

```sh
Copy-Item .env.example .env
```

สำหรับ Windows `cmd.exe` ใช้:

```bat
copy .env.example .env
```

เนื้อหาเริ่มต้นของ `frontend/.env`:

```env
VITE_API_BASE_URL=
VITE_API_PROXY_TARGET=http://localhost:3000
```

- เว้น `VITE_API_BASE_URL` ว่างเพื่อให้ Vite proxy `/api` ไป backend
- เปลี่ยน `VITE_API_PROXY_TARGET` หาก backend อยู่ที่ port หรือ host อื่น

รัน frontend:

```sh
npm run dev
```

Frontend เปิดที่:

- `http://localhost:5173`

Vite จะส่งคำขอ `/api/*` ไปยัง backend ที่ port 3000

## 5. รันสำหรับ development ทั้งระบบ

เปิด 2 terminals

Terminal 1:

```sh
cd backend
npm run dev
```

Terminal 2:

```sh
cd frontend
npm run dev
```

เปิดหน้าเว็บและ Swagger UI แล้วทดสอบเรียงลำดับดังนี้:

1. `/api/health`
2. `/api/health/database`
3. `/api/docs`
4. `GET /api/insurers`
5. `GET /api/categories`
6. `GET /api/plans/details`

ระบบจะทำงานแบบเต็มรูปแบบเมื่อมี data ในตารางหลัก ได้แก่
`insurers`, `categories`, `plans`, `coverages`, `plan_coverages`
และ `premium_rates`

รายละเอียดข้อมูลที่ต้องใช้สำหรับ seed อยู่ในหัวข้อ 7 ของ
`docs/DATABASE.md`

## 6. Build frontend

```sh
cd frontend
npm run build
npm run preview
```

Preview จะรัน build ที่ build output โดยปกติอยู่ที่ port ที่ Vite แสดงบน terminal

## 7. ทดสอบ backend

```sh
cd backend
npm test
```

Unit test รวมการทดสอบ logic คำนวณอายุและเบี้ยใน
[insuranceCalculations.test.js](/C:/file_comsi/insurance/backend/tests/insuranceCalculations.test.js)
ครอบคลุม:

- คำนวณอายุก่อน/หลังวันเกิดของปีปัจจุบัน
- คำนวณอายุสำหรับ leap year
- แปลง premium เป็นสตางค์และคำนวณยอดรวม
- เลือก premium rate ที่ตรงช่วงอายุ
- กรณีไม่พบหรือพบ premium rate ซ้ำซ้อน

## 8. Swagger / OpenAPI

Swagger UI ถูก mount ที่ `/api/docs` ใน [app.js](/C:/file_comsi/insurance/backend/src/app.js)
และ API specification อยู่ใน [openapi.js](/C:/file_comsi/insurance/backend/src/docs/openapi.js)

ใช้งาน Swagger เพื่อ:

- ดู endpoint ทั้งหมด
- ดู request/response schema
- ทดสอบ `GET`, `POST`, `PUT`, `PATCH` และ `DELETE`
- ตรวจ validation และ status code

หมายเหตุ: Swagger UI เป็นหน้าทดสอบ API ไม่ใช่หน้าจัดการฐานข้อมูล
