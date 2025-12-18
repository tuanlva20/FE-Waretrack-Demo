# FE-WareTrack

Frontend service for the WareTrack warehouse management application. A modern React-based system for tracking inventory, managing purchases, returns, and warehouse operations.

## Overview

FE-WareTrack is a comprehensive warehouse management interface built with React and Material-UI. It provides features for:
- Inventory tracking and management
- Purchase order processing
- Return management
- Warehouse operations

## Tech Stack

- **Frontend Framework**: React 19.1.1
- **Build Tool**: Vite 7.1.3
- **UI Library**: Material-UI (MUI) 7.3.1
- **Language**: JavaScript (with TypeScript support)
- **Containerization**: Docker & Nginx

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager
- Docker (optional, for containerized deployment)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd FE-waretrack
```

2. Install dependencies:
```bash
npm install
```

3. Setup environment variables:
```bash
cp .env.example .env
```

### Development

Start the development server:
```bash
npm run dev
```

### Build

Create a production build:
```bash
npm run build
```

## Project Structure
- `src/`: Source code
- `types/`: TypeScript type definitions
- `deploy/`: Docker and nginx configuration
- `.env.example`: Environment variables template