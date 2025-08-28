# Replit.md

## Overview

ShopSmart Chat SDK is a complete e-commerce chat solution featuring an AI-powered assistant that helps users find products through natural language conversations. The SDK supports both embedded widget integration and full-screen chat interfaces, offering multimodal interaction capabilities including text, image, and voice inputs for product discovery and recommendations.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (August 28, 2025)

✓ Completed full chat SDK development with all requested features
✓ Implemented multi-modal input support (text, image upload, voice recording)
✓ Added multi-language voice support (English, Hindi, Arabic)
✓ Created embedded widget mode for easy website integration
✓ Built full-screen embedded chat interface
✓ Fixed all TypeScript errors and deployment issues
✓ Created comprehensive documentation and README
✓ Prepared project for deployment with proper file structure

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for the user interface
- **Vite** as the build tool and development server with hot module replacement
- **Wouter** for lightweight client-side routing
- **TanStack React Query** for server state management and API caching
- **Tailwind CSS** with shadcn/ui component library for consistent design system
- **Radix UI** primitives for accessible, unstyled components

### Backend Architecture
- **Express.js** with TypeScript for the REST API server
- **Node.js ESM** modules for modern JavaScript support
- **Multer** for handling file uploads (images, audio)
- **In-memory storage** with interface-based design allowing easy database migration
- **Modular service architecture** separating OpenAI integration, recommendations, and storage

### Data Storage Solutions
- **Drizzle ORM** configured for PostgreSQL with schema-first design
- **Neon Database** serverless PostgreSQL for production
- **JSON-based session storage** for chat messages and user interactions
- **Schema validation** using Zod for type-safe data handling

### AI and ML Integration
- **OpenAI GPT-5** for natural language processing and chat responses
- **Image analysis** capabilities for product image understanding
- **Audio transcription** for voice input processing
- **Smart product recommendations** based on user queries and preferences

### Authentication and Session Management
- **Session-based authentication** with connect-pg-simple for PostgreSQL session storage
- **UUID-based identifiers** for all entities
- **User management** with encrypted password storage

### Chat System Architecture
- **Real-time chat interface** with typing indicators and message history
- **Multimodal input support** (text, image upload, voice recording)
- **Context-aware responses** maintaining conversation history
- **Product recommendation integration** within chat conversations
- **Embeddable chat widget** for external website integration

### External Dependencies
- **OpenAI API** for GPT-5 language model and image/audio processing
- **Neon Database** for serverless PostgreSQL hosting
- **Google Fonts** for typography (Inter, DM Sans, Fira Code, Geist Mono)
- **Replit development tools** for hot reloading and error overlay
- **shadcn/ui** component system built on Radix UI primitives

### Development and Deployment
- **TypeScript** for type safety across frontend and backend
- **ESLint and Prettier** for code quality and formatting
- **Drizzle Kit** for database migrations and schema management
- **Production build** process with esbuild for server bundling
- **Development mode** with Vite proxy and Express middleware integration