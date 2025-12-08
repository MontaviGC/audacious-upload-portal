# The Audacious Agency Client Upload Portal

## Overview

This is a client file upload portal for The Audacious Agency. The application allows clients to securely upload project assets (files) through a web interface. When files are uploaded, they are automatically organized into a structured Google Drive folder system, logged to a Google Sheet for tracking, and both the client and agency team are notified via Gmail.

The application is built as a full-stack TypeScript application with a React frontend and Express backend, designed to run on Replit with integrated Google services (Drive, Sheets, Gmail).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript, using Vite as the build tool and development server.

**UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling. The design system uses a "new-york" style variant with custom theme colors including a brand-specific "rose-gold" color for The Audacious Agency.

**Routing**: Wouter for lightweight client-side routing with a simple home page and 404 fallback.

**State Management**: React Hook Form for form validation with Zod schemas, and TanStack Query (React Query) for server state management.

**File Upload**: React Dropzone for drag-and-drop file upload functionality with visual progress indicators.

**Key Design Decisions**:
- Single-page application focused on the upload form
- Mobile-responsive design using Tailwind breakpoints
- Custom fonts (Montserrat for display, Inter for body text)
- Component-based architecture with reusable UI primitives
- Form validation happens client-side before submission

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js.

**File Handling**: Multer middleware configured for in-memory file storage with a 50MB file size limit and maximum 10 files per upload.

**API Design**: RESTful POST endpoint (`/api/upload`) that accepts multipart form data with files and client information (business name, email).

**Upload Processing Flow**:
1. Receive and validate form data using Zod schemas
2. Create organized folder structure in Google Drive (business folder → assets subfolder)
3. Upload files to the assets folder
4. Share the assets folder with the client's email
5. Log upload details to Google Sheets for tracking
6. Send notification emails to both client and agency team

**Static File Serving**: Production builds serve the compiled frontend from the `dist/public` directory with fallback to `index.html` for client-side routing.

**Development**: Vite development server runs alongside Express in development mode with Hot Module Replacement (HMR).

**Key Design Decisions**:
- In-memory file storage (not disk-based) for security and simplicity
- Synchronous upload processing - all steps complete before responding to client
- Error handling returns appropriate HTTP status codes with error messages
- Production build bundles specific server dependencies to reduce cold start times

### Data Storage

**Database**: Configured for PostgreSQL with Drizzle ORM, though the current implementation uses in-memory storage for user data via a `MemStorage` class.

**Schema**: Minimal user table defined in `shared/schema.ts` with username and password fields (not currently used in the upload flow).

**Upload Form Schema**: Validates business name (minimum 2 characters) and email address format.

**Key Design Decisions**:
- Database setup is prepared but not utilized for the core upload functionality
- Upload metadata is stored in Google Sheets rather than a database
- Schema definitions use Drizzle with Zod validation for type safety

### External Dependencies

**Google Drive API**: 
- Stores uploaded client files in an organized folder hierarchy
- Root folder ID: `1lPc04xYy4-XvQQJWP7L6tnMlJUBL6zfj`
- Creates business-specific folders and assets subfolders
- Implements file sharing with client email addresses

**Google Sheets API**:
- Logs all uploads to spreadsheet ID: `1Q79J8dKbtWEWXj9Fm3qsbPDfv-BYTkTlDSJha-vkEq8`
- Tracks business name, email, uploaded file names, and folder URLs

**Gmail API**:
- Sends confirmation emails to clients after successful uploads
- Sends notification emails to agency team (`admin@theaudaciousagency.com`)
- Optionally sends folder links to additional team members

**Replit Integrations**:
- Google Drive connection: `conn_google-drive_01KBRZTBWS7ETD7V5K097RBZRR`
- Google Sheets connection: `conn_google-sheet_01KBRZWSK8CST7BZYFBJ38KK8E`
- Gmail connection: `conn_google-mail_01KBRZY2SRZTAARRMKMN0YX7QT`
- Authentication handled via Replit's connector system with automatic token refresh

**Build Tools**:
- Vite for frontend bundling with React plugin
- esbuild for server bundling with selective dependency bundling
- TypeScript for type checking across the entire codebase
- Tailwind CSS via Vite plugin for styling

**Development Tools**:
- Replit-specific plugins for error overlay, cartographer, and dev banner
- Custom meta images plugin for OpenGraph image URL updates

**Key Design Decisions**:
- Relies on Replit's managed Google API connections rather than managing OAuth flows
- Token refresh is handled automatically by Replit's connector infrastructure
- All Google API operations happen server-side for security
- Static asset paths use Replit deployment URLs for proper meta tag rendering