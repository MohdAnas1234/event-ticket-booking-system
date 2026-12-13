# Evently – Event Ticket Booking System

## Project Overview

Evently is a full-stack event ticket booking application where users can discover upcoming events, book tickets, view their bookings, and cancel bookings. Administrators can manage events and available seats.

## Features

### User Features

- User registration and login.
- JWT-based authentication.
- Browse upcoming events.
- Search events by name and venue.
- Filter events by category.
- Book multiple tickets.
- View personal booking history.
- Cancel bookings before the event starts.
- Automatic seat restoration after cancellation.
- Prevent booking past events and events without available seats.

### Admin Features

- Create new events.
- View upcoming events.
- Update event details.
- Delete events.
- Add available seats.
- Admin-only access to management features.

## Technologies Used

**Frontend**

- React
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Router
- Lucide React

**Backend**

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

**Testing and Tools**

- Vitest
- Supertest
- Git and GitHub
- Postman

## Project Structure

```text
evently/
├── backend/
│   ├── src/
│   ├── tests/
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   ├── package.json
│   └── .env
├── prompts/
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/MohdAnas1234/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

[http://localhost:5173/](http://localhost:5173/)

## API Endpoints

### Authentication

| Method | Endpoint             | Description     |
| ------ | -------------------- | --------------- |
| POST   | `/api/auth/register` | Register a user |
| POST   | `/api/auth/login`    | Login           |

### Events

| Method | Endpoint                    | Description          |
| ------ | --------------------------- | -------------------- |
| GET    | `/api/events`               | Get upcoming events  |
| GET    | `/api/events/search`        | Search events        |
| POST   | `/api/events`               | Create event (Admin) |
| PUT    | `/api/events/:id`           | Update event (Admin) |
| DELETE | `/api/events/:id`           | Delete event (Admin) |
| POST   | `/api/events/:id/book`      | Book tickets         |
| POST   | `/api/events/:id/add-seats` | Add seats (Admin)    |

### Bookings

| Method | Endpoint                   | Description                 |
| ------ | -------------------------- | --------------------------- |
| GET    | `/api/bookings/me`         | Get current user's bookings |
| POST   | `/api/bookings/:id/cancel` | Cancel a booking            |

Protected endpoints require a valid JWT Bearer token.

## Running Tests

Run backend tests:

```bash
cd backend
npm test
```

Run backend TypeScript build:

```bash
npm run build
```

Run frontend production build:

```bash
cd frontend
npm run build
```

## My AI Usage

AI tools were used as development assistance during this project.

### How AI Was Used

- Understanding the project requirements and planning the application structure.
- Assistance with backend API implementation and debugging.
- Frontend component development and integration.
- Debugging errors and improving code.
- Understanding test failures and resolving issues.
- Preparing project documentation.

### Reflection

Using AI as a development assistant helped me understand unfamiliar concepts, identify errors, and work through implementation challenges. I reviewed and tested the suggested code, made changes where necessary, and used the project to improve my understanding of full-stack application development.

## Project Repository

GitHub: [https://github.com/MohdAnas1234/event-ticket-booking-system](https://github.com/MohdAnas1234/event-ticket-booking-system)

## Author

Mohd Anas
B.Tech – Computer Science and Engineering
