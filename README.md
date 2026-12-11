
# CloudCart - E-Commerce Backend

CloudCart is a Java-based E-Commerce backend application built using Spring Boot. It provides REST APIs for user authentication, product management, category management, and shopping cart operations.

## Features

- User Registration and Login
- JWT-Based Authentication and Authorization
- Password Encryption using BCrypt
- Category Management (CRUD)
- Product Management (CRUD)
- Product Search and Filtering
- Product Sorting and Pagination
- Shopping Cart Management
- Add, Update, Remove and Clear Cart Items
- REST API Documentation using Swagger UI

## Tech Stack

- Java 25
- Spring Boot 4.2.0
- Spring Data JPA
- Spring Security
- JWT Authentication
- MySQL
- Maven
- Swagger / OpenAPI
- Git and GitHub

## Project Structure

```text
src/main/java/in/vk/
├── config/
├── controller/
├── dto/
├── entity/
├── repository/
├── security/
└── service/
```

## Database Configuration

1. Install MySQL.
2. Create a database:

```sql
CREATE DATABASE cloudcart_db;
```

3. Configure your local database username and password in your local application configuration.

Never commit database passwords or JWT secret keys to GitHub.

## Run the Application

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Open the project in Spring Tool Suite or Eclipse.

Run the application using:

```bash
mvn spring-boot:run
```

The application runs at:

```text
http://localhost:9090
```

## Swagger API Documentation

After starting the application, open:

http://localhost:9090/swagger-ui/index.html

## Author

Vivekanand Chaurasiya

GitHub: https://github.com/vivekcoder01

## License

This project is currently developed for learning and portfolio purposes.
