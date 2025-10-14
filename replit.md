# Gestionnaire de Paiements Immobiliers - SIMMO 2.0 GESTION

## Overview

This is a French real estate payment management system with multi-user authentication and database persistence. The system allows users to manage members, track payments for real estate lots (villas, apartments, land), and view financial summaries. Each user has their own isolated data workspace. The application is designed for real estate agencies or property management companies operating in French-speaking regions, using FCFA currency.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (October 2025)

### Authentication & Database Integration
- Migrated from Electron desktop app to web-based application
- Removed Firebase dependency and implemented custom authentication
- Added PostgreSQL/SQLite database with multi-tenant data isolation
- Implemented secure session-based authentication with bcrypt password hashing
- Created REST API for all data operations
- Each user now has completely isolated access to their own data

## System Architecture

### Backend Architecture
- **Framework**: Express.js (Node.js)
- **Database**: SQLite (better-sqlite3) for development, easily upgradeable to PostgreSQL for production
- **Authentication**: Session-based with bcrypt password hashing
- **API**: RESTful API with tenant isolation
- **Security**: 
  - HttpOnly cookies
  - CSRF protection via SameSite cookie policy
  - Environment-based session secrets
  - User-scoped database queries preventing cross-tenant data access

### Frontend Architecture
- **Technology**: Vanilla JavaScript with HTML5 and CSS3
- **Architecture Pattern**: Single-page application (SPA) with tab-based navigation
- **State Management**: Class-based JavaScript (`PaymentManager`) with API persistence
- **UI Framework**: Custom CSS with modern design system using CSS variables and responsive layouts
- **Design System**: Uses Inter font family with iOS-inspired design patterns and gradient backgrounds
- **API Integration**: Fetch-based API client for all server communication

### Data Storage
- **Primary Storage**: SQLite database with multi-tenant architecture
- **Data Structure**: Relational database with four main tables:
  - `users`: Authentication and user accounts
  - `members`: Members belonging to each user
  - `payments`: Payment records with member associations
  - `lots`: Real estate properties available for each user
- **Persistence**: All data operations go through secure REST API
- **Tenant Isolation**: Every data operation validates user ownership

### Application Structure
- **Backend**: `server.js` - Express server with authentication and API routes
- **Frontend Controller**: `PaymentManager` class handles all application logic and state management
- **Authentication**: `auth-protect.js` - Client-side auth verification
- **API Client**: `api-client.js` - Centralized API communication
- **API Operations**: `api-operations.js` - Patches PaymentManager to use API instead of localStorage

## Key Components

### Authentication System
- **Login/Registration**: Secure user authentication with username/password
- **Session Management**: Express-session with secure cookie configuration
- **Password Security**: Bcrypt hashing with salt rounds
- **Access Control**: Middleware-based route protection
- **User Isolation**: Database-level tenant separation

### API Endpoints

#### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/check-auth` - Authentication status check

#### Members
- `GET /api/members` - Get all members for authenticated user
- `POST /api/members` - Create new member
- `PUT /api/members/:id` - Update member (with ownership validation)
- `DELETE /api/members/:id` - Delete member (with ownership validation)

#### Payments
- `GET /api/payments` - Get all payments for authenticated user
- `POST /api/payments` - Create new payment (validates member ownership)
- `DELETE /api/payments/:id` - Delete payment (with ownership validation)

#### Lots
- `GET /api/lots` - Get all lots for authenticated user
- `POST /api/lots` - Create new lot
- `PUT /api/lots/:id` - Update lot (with ownership validation)
- `DELETE /api/lots/:id` - Delete lot (with ownership validation)

### Data Models

#### Users
- `id`: Unique identifier
- `username`: Unique username
- `password`: Bcrypt hashed password
- `email`: User email
- `created_at`: Account creation timestamp

#### Members
- `id`: Unique identifier
- `user_id`: Owner reference (foreign key)
- `name`: Member name
- `email`: Member email
- `phone`: Member phone number
- `lots`: JSON array of selected lot IDs
- `duration`: Payment duration in months
- `created_at`: Creation timestamp

#### Payments
- `id`: Unique identifier
- `user_id`: Owner reference (foreign key)
- `member_id`: Associated member (foreign key, validated for ownership)
- `amount`: Payment amount in FCFA
- `date`: Payment date
- `month`: Payment month (YYYY-MM format)
- `created_at`: Creation timestamp

#### Lots
- `id`: Unique identifier
- `user_id`: Owner reference (foreign key)
- `name`: Lot name
- `description`: Lot description
- `location`: Lot location
- `price`: Lot price in FCFA
- `status`: Availability status
- `created_at`: Creation timestamp

### UI Components
- **Login Page**: Modern authentication interface with registration and login forms
- **Dashboard**: Overview with monthly summary and statistics in French
- **Header**: User profile display with logout button
- **Navigation**: Tab-based navigation for different sections
- **Forms**: Modal-based forms for adding/editing members, payments, and lots
- **Statistics**: Monthly and annual reporting with PDF export

## Data Flow

1. **Authentication**: User logs in, session is created
2. **Initialization**: Application loads user-specific data from API
3. **User Interactions**: All actions trigger PaymentManager methods
4. **API Calls**: Methods make authenticated requests to backend
5. **Data Validation**: Server validates user ownership before operations
6. **State Updates**: Data modifications update database and refresh UI
7. **UI Refresh**: Statistics and displays update automatically after data changes

## Security Features

- **Password Security**: Bcrypt hashing with salt
- **Session Security**: HttpOnly, SameSite cookies with environment-based secrets
- **Tenant Isolation**: All database queries scoped to authenticated user
- **CSRF Protection**: SameSite cookie policy
- **Input Validation**: Server-side validation for all inputs
- **Ownership Validation**: Every update/delete operation verifies user owns the resource

## Environment Variables

### Required for Production
- `SESSION_SECRET`: Secret key for session encryption (generate with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `NODE_ENV`: Set to 'production' for production deployment
- `DATABASE_URL` (optional): PostgreSQL connection string if upgrading from SQLite

### Optional
- `PORT`: Server port (defaults to 5000)

## Deployment Strategy

### Development
- SQLite database (`simmo.db`) created automatically
- In-memory session store (sessions lost on restart)
- Runs on port 5000 with 0.0.0.0 binding

### Production
- **Deployment Type**: VM (always-on server for stateful sessions)
- **Database**: Recommend upgrading to PostgreSQL for production
- **Session Store**: Consider Redis or PostgreSQL session store for persistence
- **Environment**: Set `NODE_ENV=production` and configure `SESSION_SECRET`
- **Security**: HTTPS recommended for secure cookies

## File Structure

```
.
├── server.js                 # Express server with authentication & API
├── SIMMO 2.0 GESTION.html   # Main application UI
├── login.html               # Login/registration page
├── script.js                # PaymentManager class and UI logic
├── auth-protect.js          # Client-side authentication check
├── api-client.js            # API communication layer
├── api-operations.js        # PaymentManager API integration
├── styles.css               # Main stylesheet
├── styles.mobile.css        # Mobile responsive styles
├── package.json             # Node.js dependencies
├── simmo.db                 # SQLite database (auto-created)
└── .gitignore              # Git ignore file
```

## Future Improvements

1. **Session Store**: Implement Redis or PostgreSQL session store for production
2. **Database**: Upgrade to PostgreSQL for better concurrent access
3. **Testing**: Add integration tests for API endpoints and auth flows
4. **Email Verification**: Add email verification for new accounts
5. **Password Reset**: Implement secure password reset flow
6. **Audit Logs**: Track user actions for compliance
7. **Export Features**: Additional export formats (Excel, CSV)

The application now features a robust multi-tenant architecture with secure authentication, isolated data access, and comprehensive API-based data management, making it suitable for production deployment with proper environment configuration.
