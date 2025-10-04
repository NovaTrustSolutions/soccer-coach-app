# Project Structure

```
soccer-coach-app/
├── frontend/
│   ├── web/                 # React web application
│   ├── mobile/             # React Native mobile apps
│   └── shared/             # Shared components and utilities
│
├── backend/
│   ├── src/
│   │   ├── api/           # API routes and controllers
│   │   ├── models/        # Database models
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utility functions
│   ├── config/            # Configuration files
│   └── tests/             # Backend tests
│
├── design-system/
│   ├── components/        # Reusable UI components
│   ├── tokens/           # Design tokens (colors, typography, etc.)
│   └── assets/           # Icons, images, and other assets
│
└── docs/                 # Documentation
    ├── api/              # API documentation
    ├── architecture/     # Architecture diagrams and decisions
    └── user-guides/      # User guides for each role
```

## Key Directories

### Frontend

#### Web Application (`frontend/web/`)
- React-based web application
- Responsive design for all screen sizes
- Modern build tooling (Vite)

#### Mobile Applications (`frontend/mobile/`)
- React Native implementation
- iOS and Android support
- Native performance optimizations

#### Shared Components (`frontend/shared/`)
- Common UI components
- Shared utilities and hooks
- Type definitions

### Backend

#### API (`backend/src/api/`)
- RESTful API endpoints
- WebSocket handlers
- Authentication middleware

#### Models (`backend/src/models/`)
- Database schemas
- Data validation
- Relationships

#### Services (`backend/src/services/`)
- Business logic
- External integrations
- Background jobs

### Design System

#### Components (`design-system/components/`)
- Atomic design structure
- Fully documented components
- Storybook integration

#### Design Tokens (`design-system/tokens/`)
- Colors
- Typography
- Spacing
- Animations

### Documentation

#### API Documentation (`docs/api/`)
- API reference
- Authentication
- Examples

#### Architecture (`docs/architecture/`)
- System design
- Data flow
- Security

#### User Guides (`docs/user-guides/`)
- Coach guide
- Parent guide
- Player guide