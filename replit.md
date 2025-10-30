# WhatsApp Cloud API SaaS Platform

## Overview

This is a comprehensive SaaS platform that enables businesses to integrate with Meta's WhatsApp Cloud API. The application provides a complete solution for managing WhatsApp business communications, including template management, message broadcasting, contact management, AI-powered features, and real-time chat capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Monorepo Structure
- **Frontend**: React.js application with TypeScript, located in `/client`
- **Backend**: Node.js/Express server with TypeScript, located in `/server`
- **Shared**: Common schemas and types, located in `/shared`
- **Database**: PostgreSQL with Drizzle ORM for data persistence

### Technology Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Express.js, TypeScript, JWT authentication
- **Database**: PostgreSQL with Drizzle ORM
- **Real-time**: WebSocket support for live updates
- **External APIs**: WhatsApp Cloud API, OpenAI API
- **Build Tools**: Vite for frontend, esbuild for backend

## Key Components

### Frontend Architecture
- **Component Library**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with custom theme variables
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for client-side routing
- **Authentication**: JWT token-based with localStorage persistence

### Backend Architecture
- **API Structure**: RESTful endpoints organized by feature domains
- **Authentication**: JWT-based with role-based access control (admin/client)
- **Database Layer**: Drizzle ORM with connection pooling via Neon serverless
- **WebSocket**: Real-time communication for live chat and notifications

### Database Schema
- **Users**: Authentication and profile management
- **Subscriptions**: Plan management with feature limits
- **WhatsApp Configs**: API credentials and business settings
- **Templates**: Message templates for WhatsApp Business API
- **Contacts**: Customer contact management with metadata
- **Messages**: Message history and status tracking
- **Broadcasts**: Bulk messaging campaigns
- **AI Configs**: OpenAI integration settings
- **Domain Configs**: Custom domain configuration

## Data Flow

### Authentication Flow
1. User submits credentials to `/api/auth/login`
2. Server validates against database
3. JWT token issued and stored in localStorage
4. Token included in Authorization header for subsequent requests

### WhatsApp Integration Flow
1. User configures WhatsApp Business API credentials
2. System validates connection with Meta's API
3. Templates synced and stored in database
4. Messages sent through WhatsApp Cloud API endpoints
5. Webhooks receive delivery status updates

### Real-time Communication
1. WebSocket connection established on user login
2. Server broadcasts message updates, notifications, and status changes
3. Frontend updates UI in real-time without page refresh

## External Dependencies

### Required Services
- **PostgreSQL Database**: Primary data storage (Neon serverless recommended)
- **WhatsApp Business API**: Meta's official API for business messaging
- **OpenAI API**: AI features for message enhancement and automation

### Optional Integrations
- **HubSpot CRM**: Customer relationship management integration
- **Email Service**: For notifications and password reset (placeholder implementation)

### Development Dependencies
- **Vite**: Frontend development server and build tool
- **TypeScript**: Type safety across the entire stack
- **Drizzle Kit**: Database schema management and migrations

## Deployment Strategy

### Environment Configuration
- **Development**: Uses Vite dev server with hot reload
- **Production**: Static build served by Express with API routes
- **Database**: Requires `DATABASE_URL` environment variable

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (automatically configured by Replit)
- `VITE_META_APP_ID`: Meta App ID for WhatsApp Embedded Signup (frontend, optional if configured per user)
- `META_APP_ID`: Meta App ID fallback for backend (optional if configured per user)
- `META_APP_SECRET`: Meta App Secret for token exchange (required for Embedded Signup)

### WhatsApp Embedded Signup Setup
To enable WhatsApp Embedded Signup:
1. Create a Meta App at https://developers.facebook.com
2. Configure Facebook Login for Business
3. Create an Embedded Signup configuration with ID `24513082438371813`
4. Set environment variables:
   - `VITE_META_APP_ID`: Your Meta App ID (for frontend SDK)
   - `META_APP_SECRET`: Your Meta App Secret (for backend token exchange)
5. Users can then click "Connect WhatsApp Business" to authorize their accounts

### Build Process
1. Frontend builds to `dist/public` using Vite
2. Backend compiles to `dist/index.js` using esbuild
3. Both served by single Express server in production

### Hosting Requirements
- **Node.js**: Runtime environment
- **PostgreSQL**: Database server
- **SSL**: Required for WhatsApp webhook endpoints
- **Domain**: Custom domain support with verification system

### Security Considerations
- JWT tokens for authentication
- Environment variables for sensitive API keys
- Input validation using Zod schemas
- CORS configuration for cross-origin requests
- Rate limiting considerations for API endpoints

### File Upload and Media
- Support for media files in WhatsApp messages
- Archiver utility for file compression
- Media URL handling for WhatsApp API integration

The application is designed to be self-hosted and provides a complete SaaS experience with admin/client dashboards, subscription management, and comprehensive WhatsApp Business API integration.