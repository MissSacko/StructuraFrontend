# Structura - Financial Product Report Generator

## Overview

Structura is a web application designed for French wealth management firms to generate regulatory compliance reports for structured financial products. The application combines document upload capabilities, structured data entry, AI-powered report generation, and validation workflows to streamline the creation of professional financial reports.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a full-stack TypeScript architecture with clear separation between client and server concerns:

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/UI components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state, local React state for UI
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **File Handling**: Multer for file uploads (PDF and images)
- **AI Integration**: OpenAI API for content generation and parsing

## Key Components

### Data Layer
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle with type-safe queries and migrations
- **Schema**: Shared TypeScript schemas between client and server
- **Storage**: In-memory storage implementation with interface for future database integration

### File Management
- **Upload System**: Supports PDF and image files up to 10MB
- **File Types**: DIC (Document d'Information Commerciale) and TS (Term Sheet) documents
- **Validation**: MIME type checking and file size limits

### AI Services
- **Report Generation**: OpenAI integration for creating structured financial reports
- **Content Parsing**: AI-powered extraction of product details from descriptions
- **Validation Points**: Automatic generation of compliance checkpoints

### User Interface
- **Dashboard**: Multi-step workflow for report creation
- **File Upload**: Drag-and-drop interface with progress indicators
- **Product Forms**: Structured data entry with AI assistance
- **Report Preview**: Real-time preview with download capabilities
- **Validation Sidebar**: Interactive checklist for compliance verification

## Data Flow

1. **File Upload**: Users upload DIC and TS documents
2. **Product Entry**: Manual entry of structured product data with optional AI parsing
3. **AI Generation**: Automated report creation using product data and AI
4. **Validation**: Interactive review of generated content with validation points
5. **Export**: PDF generation and download of final reports

The application maintains state consistency through TanStack Query's caching mechanism and uses optimistic updates for better user experience.

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Lightweight routing
- **react-hook-form**: Form state management
- **zod**: Runtime type validation

### AI and Processing
- **openai**: GPT integration for content generation
- **multer**: File upload handling
- **date-fns**: Date manipulation utilities

### Development Tools
- **vite**: Build tool and dev server
- **typescript**: Type safety
- **tsx**: TypeScript execution
- **esbuild**: Fast bundling for production

## Deployment Strategy

The application is designed for Replit deployment with:

### Development Mode
- Vite dev server with HMR for frontend
- Express server with TypeScript execution via tsx
- Replit-specific plugins for development experience

### Production Build
- Frontend: Vite build to static assets
- Backend: esbuild bundling with ES modules
- Single-server deployment with static file serving

### Database Configuration
- Uses Neon PostgreSQL with connection pooling
- Drizzle migrations for schema management
- Environment-based configuration for different deployment stages

The architecture prioritizes developer experience with hot reloading, type safety throughout the stack, and clear separation of concerns while maintaining simplicity for deployment and maintenance.