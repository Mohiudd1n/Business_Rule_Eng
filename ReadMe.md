# DSL Rules Editor - Multilingual Business Rules Management

## Overview

This is a web-based DSL (Domain-Specific Language) rules editor that enables users to create, edit, and manage business rules in both English and Arabic. The application provides a visual interface for constructing conditional business logic using a structured rule format with keywords (if, and_if, or_if, then), objects, attributes, operators, and values. The editor features real-time validation, bidirectional language support with RTL/LTR layout switching, and rule import/export functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript and Vite as the build tool

**Routing**: Wouter for client-side routing (lightweight alternative to React Router)

**UI Component Library**: Shadcn UI components built on Radix UI primitives with Material Design 3 principles
- Custom theme system using CSS variables for colors and spacing
- Tailwind CSS for utility-first styling with custom configuration
- Roboto font family for excellent multilingual support (English and Arabic)

**State Management**:
- React Context API for language/locale state (`LanguageContext`)
- Local component state using React hooks
- LocalStorage for persistence of rules and configuration
- TanStack Query (React Query) for future server state management

**Design System**: Material Design 3 with specific focus on:
- RTL/LTR bidirectional layout support
- Grid-first design optimized for data-heavy interfaces
- Strict spacing primitives (2, 4, 6, 8 Tailwind units)
- Functional clarity over decorative elements

### Backend Architecture

**Server Framework**: Express.js with TypeScript

**Build System**: 
- Development: tsx for TypeScript execution
- Production: esbuild for bundling server code
- Client bundling: Vite

**API Structure**: RESTful API pattern with `/api` prefix (routes currently minimal/placeholder)

**Storage Interface**: Abstracted storage layer with `IStorage` interface
- Current implementation: In-memory storage (`MemStorage`)
- Designed for future database integration without changing application code
- CRUD operations for users (template structure provided)

### Data Storage Solutions

**Current State**: 
- LocalStorage for client-side persistence of rules and configuration
- In-memory storage on server side (non-persistent)

**Schema Design** (Zod-based):
- `Rule`: Represents individual rule entries with id, keyword, object, attribute, operator, value, and optional Arabic translation (valueAr)
- `Configuration`: Manages available objects, attributes per object, and operators
- Default configuration includes sample data (candidate, city, document objects)

**Planned Integration**: 
- Drizzle ORM configured for PostgreSQL
- Database schema defined in `shared/schema.ts`
- Migration system ready via `drizzle-kit`
- Neon Database serverless PostgreSQL configured via `DATABASE_URL` environment variable

### External Dependencies

**Translation Service**:
- MyMemory Translation API for automated English-Arabic translation
- Client-side integration with caching mechanism
- Free tier API usage (no authentication required)
- Fallback to original text on API failures

**UI Component Primitives** (Radix UI):
- Accordion, Alert Dialog, Dialog, Dropdown Menu, Popover, Select, Tabs, Toast
- Checkbox, Radio Group, Switch, Slider
- Scroll Area, Tooltip, Collapsible
- All components fully accessible and keyboard navigable

**Fonts**: Google Fonts (Roboto family) for comprehensive Arabic and Latin character support

**Database** (Configured but not yet implemented):
- Neon Database (serverless PostgreSQL)
- Connection via `@neondatabase/serverless` package
- Drizzle ORM for type-safe database queries

### Key Architectural Decisions

**Internationalization Approach**:
- Custom translation system via React Context rather than i18n library
- Bidirectional text support with dynamic `dir` attribute switching
- Separate Arabic value fields for user-entered data
- Translation service integration for automated content translation

**Validation System**:
- Client-side validation using custom validation logic
- Rule structure validation (must start with 'if', end with 'then')
- Object-attribute combination validation against configuration
- Real-time error display with field-level feedback

**File Import/Export**:
- JSON format for rule persistence
- Client-side file handling using FileReader API
- Download via blob URLs and dynamic anchor elements
- Validation on import with error handling

**Component Architecture**:
- Atomic design pattern with reusable UI components
- Example components provided for development reference
- Separation of concerns: presentation components vs. container components
- Props-based composition for flexibility

**Form Handling**:
- React Hook Form with Zod resolvers for type-safe validation
- Controlled components for all form inputs
- Custom select components built on Radix UI primitives

**Styling Approach**:
- Utility-first CSS via Tailwind
- CSS custom properties for themeable color system
- Dark mode support via class-based theming
- Component-level style variants using class-variance-authority

**Type Safety**:
- Shared types between client and server via `shared/` directory
- Zod schemas for runtime validation and TypeScript type inference
- Path aliases for clean imports (@/, @shared/, @assets/)