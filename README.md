# WarrantyWallet

A full-stack web app to manage product warranties — track expiry dates, upload receipts, and get notified before warranties expire.

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas
- **Storage:** Cloudinary (receipt & warranty card images)
- **Auth:** JWT
- **Email:** Nodemailer (Gmail)

## Project Structure

```
WarrantyWallet/
├── be/          # Express backend
├── fe_user/     # React frontend (user)
└── fe_admin/    # React frontend (admin)
```

## Getting Started

### Backend

```bash
cd be
npm install
cp .env.example .env   # fill in your credentials
node server.js
```

### Frontend

```bash
cd fe_user
npm install
npm run dev
```

## Environment Variables

Create `be/.env` based on `be/.env.example`:

```env
PORT=5000
MONGO_URI=<your_mongodb_uri>
JWT_SECRET=<random_32_byte_hex>
EMAIL_USER=<your_gmail>
EMAIL_PASS=<your_gmail_app_password>
CLOUDINARY_CLOUD_NAME=<your_cloud_name>
CLOUDINARY_API_KEY=<your_api_key>
CLOUDINARY_API_SECRET=<your_api_secret>
```

## Features

- Register / Login with JWT auth
- Add, edit, delete warranty records
- Upload receipt and warranty card images (Cloudinary)
- Auto-fill product details by scanning receipt (Tesseract OCR)
- Expiry notifications (30 days, 7 days, 1 day, expired)
- Password reset via email
- Admin dashboard with user and warranty management
