# CloudCart – E-Commerce Backend

CloudCart is a full-stack e-commerce application backend developed using **Java, Spring Boot, Spring Security, JWT Authentication, and MySQL**. It provides REST APIs for user management, product and category management, shopping cart, order processing, online payments, product reviews, and admin operations.

## Features

### 1. Authentication & User Management

- User registration and login
- JWT-based authentication
- Role-based authorization (CUSTOMER and ADMIN)
- User profile management
- Change password functionality
- Secure password encryption
- Admin user management

### 2. Product Management

- Add new products
- View all products
- View product by ID
- Update product details
- Delete products
- Product search and filtering
- Product stock management
- Active/inactive product status

### 3. Category Management

- Create categories
- View all categories
- Update category details
- Delete categories
- Active/inactive category status

### 4. Shopping Cart

- Add products to cart
- View cart items
- Update product quantity
- Remove products from cart
- Calculate cart total

### 5. Order Management

- Place orders
- View customer orders
- View order details
- Order status management
- Confirm and deliver orders
- Cancel pending orders
- Stock management during checkout

### 6. Payment Integration

- Razorpay payment gateway integration
- Create payment orders
- Payment verification
- Payment status management
- Test-mode payment support

### 7. Product Reviews

- Submit product reviews
- Manage product ratings and feedback
- Retrieve product reviews

### 8. Admin Dashboard

- Dashboard statistics
- User management
- Product management
- Category management
- Order management
- Payment and sales overview

### 9. API Documentation

- Swagger UI integration
- OpenAPI documentation
- RESTful API endpoints

## Technology Stack

| Technology        | Purpose               |
| ----------------- | --------------------- |
| Java 25           | Programming Language  |
| Spring Boot 4.2.0 | Backend Framework     |
| Spring Security   | Application Security  |
| Spring Data JPA   | Database Operations   |
| Hibernate         | ORM                   |
| JWT               | Authentication        |
| MySQL             | Database              |
| Maven             | Dependency Management |
| Razorpay          | Payment Gateway       |
| Swagger / OpenAPI | API Documentation     |
| Git & GitHub      | Version Control       |

## Project Structure

```text
ECommerce/
│
├── src/
│   └── main/
│       ├── java/
│       │   └── in/vk/
│       │       ├── config/
│       │       ├── controller/
│       │       ├── dto/
│       │       ├── entity/
│       │       ├── exception/
│       │       ├── repository/
│       │       ├── security/
│       │       └── service/
│       │
│       └── resources/
│           └── application.properties
│
├── pom.xml
├── .gitignore
└── README.md
```

## Database Configuration

CloudCart uses MySQL as its database.

Create a database:

```sql
CREATE DATABASE cloudcart_db;
```

Configure your local database settings in `src/main/resources/application.properties`:

```properties
spring.application.name=ECommerce

spring.datasource.url=jdbc:mysql://localhost:3306/cloudcart_db
spring.datasource.username=root
spring.datasource.password=YOUR_DATABASE_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

server.port=9090
```

Replace `YOUR_DATABASE_PASSWORD` with your local MySQL password.

## How to Run the Backend

### Prerequisites

- Java JDK 25
- MySQL Server
- Maven
- IDE such as Spring Tool Suite or IntelliJ IDEA

### Step 1: Clone the Repository

```bash
git clone https://github.com/developer-vivek07/CloudCart-ECommerce.git
```

### Step 2: Open the Project

Open the project in Spring Tool Suite or IntelliJ IDEA.

### Step 3: Configure MySQL

Create the `cloudcart_db` database and update your database credentials in `application.properties`.

### Step 4: Run the Application

Run the main Spring Boot application class or use the terminal:

```bash
mvn spring-boot:run
```

The backend will start at:

```text
http://localhost:9090
```

## Swagger API Documentation

After starting the backend, open:

```text
http://localhost:9090/swagger-ui/index.html
```

Swagger provides an interactive interface to explore and test the REST APIs.

## Payment Configuration

CloudCart integrates the Razorpay payment gateway.

Add your Razorpay credentials to your local application configuration:

```properties
razorpay.key.id=YOUR_RAZORPAY_KEY_ID
razorpay.key.secret=YOUR_RAZORPAY_KEY_SECRET
```

Use your Razorpay test credentials for testing payments.

## Security

- Passwords are encrypted before storing in the database.
- JWT tokens are used for authentication.
- Role-based access control protects admin endpoints.
- Customer registration does not grant admin privileges.
- Sensitive configuration values should remain outside GitHub.

**Important:** Never commit database passwords, Razorpay secrets, JWT secrets, or other private credentials to GitHub.

## Author

**Vivekanand Chaurasiya**

GitHub: [https://github.com/developer-vivek07](https://github.com/developer-vivek07)

Repository: [https://github.com/developer-vivek07/CloudCart-ECommerce](https://github.com/developer-vivek07/CloudCart-ECommerce)

## License

This project is developed for learning and portfolio purposes.
