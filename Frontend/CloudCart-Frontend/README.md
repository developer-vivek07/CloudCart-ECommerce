# CloudCart – E-Commerce Frontend

CloudCart is a modern e-commerce frontend application developed using React and Vite. It provides a user-friendly interface for customers to browse products, manage their shopping cart, place orders, make payments, and manage their profiles.

The frontend communicates with the CloudCart Spring Boot backend through REST APIs.

## Features

### 1. User Authentication

- User registration
- User login
- JWT-based authentication
- Protected routes
- Role-based navigation

### 2. Product Management

- Browse available products
- Search products
- Filter products by category
- Sort products
- View product details
- Product reviews and ratings

### 3. Shopping Cart

- Add products to cart
- Update product quantities
- Remove products
- View cart total

### 4. Checkout & Orders

- Checkout process
- Place orders
- View order history
- Track order status
- Cancel eligible orders

### 5. Payment Integration

- Razorpay payment gateway
- Online payment checkout
- Payment status handling

### 6. User Profile

- View user profile
- Update profile details
- Change password

### 7. Admin Dashboard

- Admin dashboard
- Manage products
- Manage categories
- Manage users
- Manage orders
- Update order status

## Technology Stack

| Technology       | Purpose                    |
| ---------------- | -------------------------- |
| React            | Frontend Library           |
| Vite             | Development and Build Tool |
| JavaScript       | Programming Language       |
| HTML5            | Page Structure             |
| CSS3             | Styling                    |
| Axios            | API Requests               |
| React Router DOM | Navigation                 |
| Lucide React     | Icons                      |
| Razorpay         | Payment Integration        |
| Git & GitHub     | Version Control            |

## Project Structure

```text
CloudCart-Frontend/
│
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

## Prerequisites

- Node.js
- npm
- Git
- CloudCart Spring Boot backend

## Installation and Setup

### Step 1: Navigate to Frontend Directory

```bash
cd Frontend/CloudCart-Frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Start the Development Server

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

## Backend Connection

CloudCart frontend communicates with the Spring Boot backend.

Default backend URL:

```text
http://localhost:9090
```

Make sure the backend application and MySQL database are running before using the frontend.

## Production Build

To create a production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Security

- JWT tokens are used for authenticated API requests.
- Protected routes restrict unauthorized access.
- Admin routes require admin authorization.
- Never expose private API keys or payment secrets in frontend code.

## Author

**Vivekanand Chaurasiya**

GitHub: https://github.com/developer-vivek07

Backend Repository: https://github.com/developer-vivek07/CloudCart-ECommerce

## License

This project is developed for learning and portfolio purposes.
