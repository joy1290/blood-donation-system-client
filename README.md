# 🩸 BloodBridge — Frontend

BloodBridge is a modern blood donation platform that connects blood donors with people in need. This repository contains the frontend application built with Next.js, React, TypeScript, and Tailwind CSS.

## 🌐 Live Demo

- **Frontend:** https://blood-donation-system-client.vercel.app
- **Backend API:** https://blood-donation-system-server.vercel.app
- **Backend Repository:** https://github.com/joy1290/blood-donation-system-server

## ✨ Features

- User registration and login
- Donor profile management
- Create blood donation requests
- Browse public donation requests
- Search donors by blood group
- Filter donors by district and upazila
- Manage personal blood requests
- Track accepted donations
- Donor dashboard
- Volunteer dashboard
- Admin dashboard
- Role-based user interface
- Funding and donation page
- AI-powered chatbot
- Responsive interface

## 🛠️ Technology Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React
- REST API
- Vercel

## 📁 Project Structure

```text
blood-donation-system-client/
├── src/
│   └── app/
│       ├── dashboard/
│       │   ├── admin/
│       │   ├── volunteer/
│       │   ├── create-request/
│       │   ├── my-donations/
│       │   ├── my-requests/
│       │   └── profile/
│       ├── donation-requests/
│       ├── funding/
│       ├── login/
│       ├── register/
│       ├── requests/
│       └── search/
├── public/
├── package.json
└── README.md
```

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/joy1290/blood-donation-system-client.git
cd blood-donation-system-client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

For production:

```env
NEXT_PUBLIC_API_URL=https://blood-donation-system-server.vercel.app
```

### 4. Start Development Server

```bash
npm run dev
```

Open:

http://localhost:3000

### 5. Build for Production

```bash
npm run build
```

## 🔗 Backend Integration

The frontend communicates with the BloodBridge backend through REST API endpoints.

Backend repository:

https://github.com/joy1290/blood-donation-system-server

## 🚀 Deployment

The frontend is deployed using Vercel.

Production URL:

https://blood-donation-system-client.vercel.app

Configure the `NEXT_PUBLIC_API_URL` environment variable in Vercel before deployment.

## 👨‍💻 Developer

**Joy Gopal Dhar**

- GitHub: https://github.com/joy1290
- Portfolio: https://my-portfolio-kappa-one-68.vercel.app/

## 🩸 BloodBridge

Every Drop Matters. Give Blood. Give Life.
A single blood donation can help save lives.
