# StayFinder – Full Stack Airbnb Clone (Backend Focused)

A backend system inspired by Airbnb, built with **Node.js**, **Express.js**, and **MongoDB**.

## Features

- 🔐 Secure authentication with **JWT** + **bcrypt** password hashing
- 🏠 Full CRUD REST APIs for property listings
- 📅 Booking system with date-overlap validation
- ⭐ Reviews & ratings (auto-updates property average rating)
- ☁️ Cloud image uploads via Cloudinary
- 📍 Location-based search & filtering (city, price range, guests, property type)
- 🛡️ Role-based access control (guest / host / admin)

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT, bcryptjs |
| Image Storage | Cloudinary |
| File Upload | Multer |

## Project Structure

```
stayfinder-backend/
├── config/
│   ├── db.js              # MongoDB connection
│   └── cloudinary.js      # Cloudinary config
├── controllers/
│   ├── authController.js
│   ├── propertyController.js
│   ├── bookingController.js
│   └── reviewController.js
├── middleware/
│   ├── authMiddleware.js  # JWT protect + role authorize
│   ├── errorMiddleware.js
│   └── uploadMiddleware.js
├── models/
│   ├── User.js
│   ├── Property.js
│   ├── Booking.js
│   └── Review.js
├── routes/
│   ├── authRoutes.js
│   ├── propertyRoutes.js
│   ├── bookingRoutes.js
│   └── reviewRoutes.js
├── utils/
│   └── generateToken.js
├── .env.example
├── server.js
└── package.json
```

## Getting Started

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd stayfinder-backend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/stayfinder
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
```

### 3. Run the Server

```bash
npm run dev   # development (nodemon)
npm start     # production
```

Server runs at `http://localhost:5000`.

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Private | Get current user |

### Properties
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/properties` | Public | List/search properties (`?city=&minPrice=&maxPrice=&guests=&propertyType=&search=`) |
| GET | `/api/properties/:id` | Public | Get single property |
| POST | `/api/properties` | Host | Create property |
| PUT | `/api/properties/:id` | Host (owner) | Update property |
| DELETE | `/api/properties/:id` | Host (owner) | Delete property |
| POST | `/api/properties/:id/images` | Host (owner) | Upload images (multipart `images`) |

### Bookings
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/bookings` | Private | Create booking |
| GET | `/api/bookings/my` | Private | My bookings (guest) |
| GET | `/api/bookings/host` | Private | Bookings for my properties (host) |
| GET | `/api/bookings/:id` | Private | Get single booking |
| PUT | `/api/bookings/:id/status` | Private | Update status (confirm/cancel/complete) |

### Reviews
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/properties/:propertyId/reviews` | Public | Get reviews for property |
| POST | `/api/properties/:propertyId/reviews` | Private | Create review (requires completed booking) |
| DELETE | `/api/reviews/:id` | Private (owner) | Delete review |

## Sample Requests

**Signup**
```json
POST /api/auth/signup
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "password123",
  "role": "host"
}
```

**Create Property**
```json
POST /api/properties
Authorization: Bearer <token>
{
  "title": "Cozy Beachside Villa",
  "description": "A beautiful villa near the beach.",
  "pricePerNight": 120,
  "location": { "city": "Goa", "country": "India" },
  "maxGuests": 4,
  "bedrooms": 2,
  "bathrooms": 2,
  "propertyType": "villa"
}
```

**Create Booking**
```json
POST /api/bookings
Authorization: Bearer <token>
{
  "propertyId": "<property_id>",
  "checkIn": "2026-09-01",
  "checkOut": "2026-09-05",
  "guests": 2
}
```

## Deployment Notes

- Use **MongoDB Atlas** for a free hosted database.
- Deploy on **Render**, **Railway**, or **Cyclic** for a quick free backend deployment.
- Set environment variables in your host's dashboard (never commit `.env`).

## License

ISC
