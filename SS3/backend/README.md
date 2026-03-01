# GC-GMS SS3 Backend - Authentication System

Backend API for the Graduation Management System (Subsystem 3) with role-based authentication for Registrar and VPAA roles.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account with database access
- PostgreSQL client (optional)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment configuration:
```bash
copy .env.example .env
```

3. Configure your `.env` file with Supabase credentials:
```env
PORT=5000
NODE_ENV=development

# Supabase Connection Pooling
DB_HOST=aws-x-region.pooler.supabase.com
DB_PORT=6543
DB_NAME=postgres
DB_USER=postgres.xxxxxxxxxxxxx
DB_PASSWORD=your-password
DB_SSL=true

# JWT Configuration
JWT_SECRET=your-generated-secret
JWT_EXPIRES_IN=24h

# CORS
FRONTEND_URL=http://localhost:3000
```

**Getting Supabase credentials:**
- Navigate to: Project Settings → Database → Connection Pooling
- Use the Transaction mode connection details
- Port should be 6543 (not 5432)

**Generate JWT secret:**
```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Database Setup

Ensure your Supabase database has the required schema:
- users table with columns: id, email, password_hash, first_name, last_name, role, is_active
- uuid-ossp extension enabled
- Indexes on email and role columns

## Running the Server

Development mode:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

## Project Structure

```
src/
├── config/
│   └── db.ts                  # PostgreSQL connection pool
├── controllers/
│   └── authController.ts      # Request handlers
├── middleware/
│   └── auth.ts                # JWT authentication middleware
├── routes/
│   └── authRoutes.ts          # API route definitions
├── services/
│   └── authService.ts         # Business logic layer
├── types/
│   └── express.d.ts           # TypeScript type extensions
├── app.ts                     # Express application setup
└── server.ts                  # Entry point
```

## API Endpoints

### **POST** `/api/auth/login`

Authenticate user and receive JWT token.

**Request:**

```json
{
  "email": "registrar@gordoncollege.edu.ph",
  "pPOST /api/auth/login

Authenticates user credentials and returns JWT token.

Request body:
```json
{
  "email": "registrar@gordoncollege.edu.ph",
  "password": "Registrar@2026"
}
```

Response (success):
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
  "user": {
    "id": "uuid",
    "email": "registrar@gordoncollege.edu.ph",
    "role": "registrar",
    "firstName": "Maria",
    "lastName": "Santos"
  }
}
```

### GET /api/auth/me

Returns authenticated user information. Requires JWT token in Authorization header.

Request headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "vpaa@gordoncollege.edu.ph",
    "role": "vpaa",
    "firstName": "Jose",
    "lastName": "Reyes"
  }
}
```

### GET /health

Server health check endpoint.

## Testing

Test the API using PowerShell:

```powershell
# Health check
Invoke-RestMethod -Uri "http://localhost:5000/health" -Method GET

# Login
$body = @{
    email = "registrar@gordoncollege.edu.ph"
    password = "Registrar@2026"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -ContentType "application/json" -Body $body
```

Test accounts:
- Registrar: `registrar@gordoncollege.edu.ph` / `Registrar@2026`
- VPAA: `vpaa@gordoncollege.edu.ph` / `VPAA@2026`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production build

## Security Features

- Password hashing with bcrypt (cost factor 10)
- JWT token-based authentication (24h expiration)
- CORS protection for specified origins
- Parameterized SQL queries to prevent injection attacks
- SSL/TLS encryption for database connections

## Troubleshooting

**Database connection errors:**
- Verify environment variables are correctly set
- Ensure using connection pooling port (6543) not direct port (5432)
- Check Supabase project is not paused

**Authentication failures:**
- Confirm user accounts exist in database
- Verify password hashes are correctly generated
- Check user account is_active flag is true

**CORS errors:**
- Confirm FRONTEND_URL matches your frontend server port
- Ensure credentials option is enabled in frontend requests

## Notes

- Never commit `.env` file to version control
- Generate new JWT secret for production deployments
- Consider implementing rate limiting for production use
- Monitor connection pool usage in high-traffic scenarios