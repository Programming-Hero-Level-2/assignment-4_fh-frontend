# 🖥️ FoodHub – Frontend

The web client for **FoodHub**, a multi-vendor food ordering platform. Built with **Next.js** and **Tailwind CSS**, it delivers a fast, responsive, and SEO-friendly experience across customer, vendor, and admin workflows.

---

## 📌 What It Covers

- **Customer Storefront:** Browse restaurants, filter menus, manage the shopping cart, place orders, track order statuses, and submit reviews & ratings.
- **Vendor Dashboard:** Dedicated dashboard for restaurant owners to manage menus, update item availability, and handle incoming orders.
- **Admin Dashboard:** Dedicated dashboard for admins to manage users, approve or manage restaurants, and view all orders and menus across the platform.
- **Role-Based Routing & UI:** Protects dashboard routes and adapts navigation based on user roles (`Customer`, `Vendor`, `Admin`).

---

## 🛠️ Tech Stack

- **Framework:** Next.js
- **Styling:** Tailwind CSS

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+)
- Running instance of the **FoodHub Backend**

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Start the Development Server
```bash
# Development
npm run dev

# Production build & start
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
