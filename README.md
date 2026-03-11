# React User Management Table

A React TanStack Table assessment by Sean Goosen.

## Overview

This project is a user management interface built with React, TypeScript, Vite, Tailwind CSS, and TanStack Table. It focuses on presenting and managing user records in a responsive, interactive table with filtering, inline edits, pagination, and expandable nested project rows.

The UI is optimized for readability and quick data operations:

- Responsive table layout for desktop and mobile
- Inline role/status editing with validation
- Expandable per-user projects panel
- Filter controls and user count feedback
- Empty-state handling for filtered results
- Client-side data sanitization at import time

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- TanStack Table (`@tanstack/react-table`)
- Docker / Docker Compose

## Project Structure

```text
assessmentReactUI/
  data/
    users/
      mockUsers.json
      mockUsersValidation.json
  public/
  src/
    components/
      Header.tsx
      Footer.tsx
      table/
        Columns.tsx
        EmptyState.tsx
        filterSort.ts
        ProjectsPanel.tsx
        TableHeader.tsx
        TablePagination.tsx
        TableToolbar.tsx
        UserManagementTable.tsx
        UserRow.tsx
    features/
      users/
        types.ts
        UsersContext.tsx
    App.tsx
    main.tsx
    index.css
  Dockerfile
  docker-compose.yml
  package.json
```

## Core Features

### 1. User Data Table

The main table is powered by TanStack Table and supports:

- Column-based rendering
- Derived row models for filtering/sorting/pagination
- Responsive column behavior
- Empty-state rendering when no rows match filters

### 2. Inline Editing

Role and status fields are inline-editable per row.

- Clicking a field enters edit mode
- Selection commits the change
- Validation is enforced before commit
- Edited rows are visually highlighted

### 3. Expandable Nested Projects

Each user can expose an expandable projects panel:

- Expand/collapse behavior per row
- Mobile card layout for project items
- Desktop nested table for project details
- Visual priority/active indicators

### 4. Import-Time Data Sanitization

On app initialization, incoming mock user data is sanitized before entering state.

Validation rules applied:

- Name must be present
- Name is trimmed and truncated to max 20 characters
- Email must be present
- Role must be one of: `Admin`, `Editor`, `Viewer`
- Status must be one of: `Active`, `Inactive`
- Projects must be absent or a valid projects array
- Invalid user records are removed

This keeps rendering and interactions resilient even when mock data includes malformed records.

## State Management

The app uses a split context pattern in `UsersContext.tsx`:

- State context: exposes `users` and `updatedIds`
- Dispatch context: exposes `updateUser`

Why this pattern:

- Components that only dispatch actions do not re-render on every state update
- Improves render performance in table-heavy interfaces

## Architecture Flow

The table flow is intentionally linear so data integrity and rendering performance stay predictable:

1. Import and sanitize raw data
2. Keep sanitized users in context state
3. Build TanStack table row models from context users
4. Render memoized row components from the row model
5. Validate inline edits and patch only the target user
6. Recompute derived rows (filter/sort/page) and update only impacted rows

In short:

- Input boundary: sanitization and normalization
- State boundary: context owns source-of-truth users
- View boundary: TanStack derives presentation row models
- Update boundary: validated patch updates with stable callbacks

## Local Development

### Prerequisites

- Node.js 20+ (Node 24 works and matches Docker image)
- npm

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev -- --host 0.0.0.0 --port 5173
```

Then open:

- http://localhost:5173

### Lint

```bash
npm run lint
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview -- --host 0.0.0.0 --port 5173
```

## Docker Usage

### Build Image

```bash
docker compose build
```

### Start App

```bash
docker compose up
```

### Open Shell in Running Container

```bash
docker compose exec app sh
```

### One-Off Shell with Mounted Repo

```bash
docker compose run --service-ports app sh
```

## UI and Interaction Notes

- Rows with projects are clickable and expandable
- Inline edit controls are intentionally scoped to role and status
- Filter toolbar updates visible row count live
- Empty-state messaging appears when current filters produce zero matches

## Data Model

### User

- `id: string`
- `name: string`
- `email: string`
- `role: 'Admin' | 'Editor' | 'Viewer'`
- `status: 'Active' | 'Inactive'`
- `projects: UserProject[]`

### UserProject

- `id: string`
- `name: string`
- `priority: 'Low' | 'Medium' | 'High'`
- `active: boolean`

## Troubleshooting

### Port already in use

Run the dev server on a different port:

```bash
npm run dev -- --host 0.0.0.0 --port 5174
```

### Lint errors fail CI/local checks

Run:

```bash
npm run lint
```

Fix reported issues, then re-run.

### Docker command fails

- Confirm Docker Desktop/Engine is running
- Confirm `docker compose` is installed
- Rebuild image:

```bash
docker compose build --no-cache
```

## Future Enhancements

- Persist edits to an API or local storage
- Add sortable headers with visible sort indicators
- Add bulk row actions
- Add server-side pagination/filtering
- Add role/status badges in summary cards

## License

No license file is currently defined in this repository.
