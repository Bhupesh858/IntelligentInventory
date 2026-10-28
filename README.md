# 📦 Intelligent Inventory Management System with AI Demand Forecasting

> A production-grade, full-stack inventory management web application featuring automated machine learning demand forecasting, concurrency-locked inventory transactions, and end-to-end security.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://intelligent-inventory-ten.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend%20API-Render-46E3B7?style=for-the-badge&logo=render)](https://intelligent-inventory-api-1fqf.onrender.com)
[![Database](https://img.shields.io/badge/Database-TiDB%20Cloud-blue?style=for-the-badge&logo=mysql)](https://tidbcloud.com)

🔗 **Live Production URL:** [https://intelligent-inventory-ten.vercel.app](https://intelligent-inventory-ten.vercel.app)

---

## 🚀 Key Features

- **📊 Real-time Stock Tracking:** Concurrency-locked inventory updates preventing race conditions.
- **🤖 AI Demand Forecasting:** Scikit-Learn linear regression engine analyzing sales velocity to project 7-day demand and safety stock.
- **🔒 Enterprise Security:** JWT authentication, bcrypt hashing, rate limiting, and Helmet HTTP protection.
- **⚡ High Performance:** Sub-10ms API latency, date-indexed queries, and Gzip response compression.
- **📱 Fully Responsive:** Standardized desktop & mobile UI built with React, Vite, and Tailwind CSS.

---

## 🛠️ Architecture & Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Lucide Icons (Hosted on Vercel)
- **Backend:** Node.js, Express, Multer, Helmet, Compression (Hosted on Render via Docker)
- **AI Engine:** Python 3, Scikit-Learn, Pandas, NumPy
- **Database:** TiDB Cloud Serverless MySQL (TLS 1.2 encrypted)
- **Analytics:** Vercel Web Analytics & Google Search Console
