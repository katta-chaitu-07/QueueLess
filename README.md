# QueueLess — Smart College Queue Management System

**QueueLess** is a web-based college queue management system designed to simplify and digitize student services. It helps students avoid long physical queues by allowing them to book appointments, generate queue tickets, track their position, and receive notifications online.

The platform provides dedicated dashboards for Students, Faculty, and Administrators, making college service management more organized, efficient, and transparent.

---

## 🚀 Key Features

### 👨‍🎓 Student Portal
- Student registration and secure login.
- Browse available departments and queues.
- Generate queue tickets.
- Track ticket status.
- Book appointments with faculty.
- View appointment status.
- Receive notifications.
- Manage student profile.

### 👨‍🏫 Faculty Portal
- Secure faculty authentication.
- Faculty dashboard.
- Manage assigned queues.
- View and manage student appointments.
- Handle student service requests.
- Track queue activity.
- Manage faculty profile.

### 🛠️ Admin Portal
- Admin authentication and authorization.
- Dashboard with management overview.
- Manage departments.
- Manage faculty accounts.
- Manage student records.
- Create and manage queues.
- Manage appointments.
- Manage service requests.

### ⚙️ Core System Features
- JWT-based authentication.
- Role-based access control.
- RESTful API architecture.
- PostgreSQL database integration.
- Queue ticket lifecycle management.
- Appointment validation and status management.
- Notification management.
- Backend input validation.

---

## 🧰 Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Java 25, Spring Boot 4 |
| ORM | Hibernate, Spring Data JPA |
| Database | PostgreSQL |
| Security | Spring Security, JWT |
| Build Tool | Maven |
| API Communication | Axios, REST APIs |
| Routing | React Router |
| Icons | Lucide React |
| IDE | IntelliJ IDEA |

---

## 🏗️ System Architecture

QueueLess follows a three-layer architecture.

```text
          STUDENT / FACULTY / ADMIN
                     |
                     v
             REACT FRONTEND
             (TypeScript + Vite)
                     |
                     | HTTP / REST API
                     v
             SPRING BOOT BACKEND
                     |
          +----------+----------+
          |          |          |
          v          v          v
       Security   Services   Controllers
          |          |          |
          +----------+----------+
                     |
                     v
              SPRING DATA JPA
                     |
                     v
                HIBERNATE
                     |
                     v
              POSTGRESQL DB
```

---

## 📂 Project Structure

```text
QueueLess/
│
├── Backend/
│   └── backend/
│       ├── src/
│       │   └── main/
│       │       ├── java/com/queueless/backend/
│       │       │   ├── config/
│       │       │   ├── controller/
│       │       │   ├── dto/
│       │       │   ├── entity/
│       │       │   ├── exception/
│       │       │   ├── repository/
│       │       │   ├── security/
│       │       │   ├── service/
│       │       │   └── util/
│       │       │
│       │       └── resources/
│       │           └── application.properties
│       │
│       ├── pom.xml
│       └── mvnw
│
├── Frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── student/
│   │   │   ├── faculty/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── context/
│   │   └── App.tsx
│   │
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## 🗄️ Database

QueueLess uses PostgreSQL as its relational database.

The application includes the following core entities:

- Users
- Departments
- Queues
- Queue Tickets
- Appointments
- Notifications
- Service Requests

Entity relationships are managed using Hibernate and Spring Data JPA.

---

## 🔐 Authentication & Authorization

QueueLess uses Spring Security and JSON Web Tokens (JWT) for authentication.

The system supports three roles:

| Role | Access |
|---|---|
| STUDENT | Student dashboard and services |
| STAFF | Faculty dashboard and assigned services |
| ADMIN | Administrative management |

Protected endpoints require valid authentication, and role-based authorization controls access to resources.

---

## ⚡ Getting Started

Follow these instructions to run QueueLess locally.

### Prerequisites

Install the following:

- Java 25
- Node.js and npm
- PostgreSQL
- IntelliJ IDEA or another Java IDE
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/katta-chaitu-07/QueueLess.git

cd QueueLess
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend/backend
```

Create a PostgreSQL database:

```sql
CREATE DATABASE queueless;
```

Configure your `application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/queueless
spring.datasource.username=YOUR_DB_USERNAME
spring.datasource.password=YOUR_DB_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

server.port=8080

jwt.secret=${JWT_SECRET}
jwt.expiration=86400000
```

Set the `JWT_SECRET` environment variable to a sufficiently long, securely generated secret compatible with your JWT signing algorithm.

Run the backend:

**Windows:**

```bash
.\mvnw.cmd spring-boot:run
```

**Linux / macOS:**

```bash
./mvnw spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🔗 API Architecture

The frontend communicates with the Spring Boot backend through REST APIs.

Main API modules include:

| Module | Base Endpoint |
|---|---|
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Departments | `/api/departments` |
| Queues | `/api/queues` |
| Queue Tickets | `/api/tickets` |
| Appointments | `/api/appointments` |
| Notifications | `/api/notifications` |
| Service Requests | `/api/requests` |

*Note: These are module-level endpoint references. Refer to the respective controllers for individual endpoint methods and request formats.*

---

## 🖥️ Screenshots

Screenshots of the application will be added here.

### Student Dashboard

_Add student dashboard screenshot here._

### Faculty Dashboard

_Add faculty dashboard screenshot here._

### Admin Dashboard

_Add admin dashboard screenshot here._

---

## 🔮 Future Enhancements

- Real-time queue updates.
- Email and SMS notifications.
- Advanced queue analytics.
- Production deployment.
- Docker-based application deployment.
- Improved reporting and management features.

---

## 🎯 Project Objective

The primary objective of QueueLess is to reduce waiting time, improve student service accessibility, and make college administration more efficient through a centralized digital queue management platform.

---

## 👨‍💻 Developer

**Chaitanya Katta**

- GitHub: [katta-chaitu-07](https://github.com/katta-chaitu-07)
- Project: [QueueLess](https://github.com/katta-chaitu-07/QueueLess)

---

## 📄 License

This project is developed for educational and academic purposes. A formal open-source license can be added separately if the project is intended for public reuse.

---

**QueueLess — Less Waiting. More Doing.**
