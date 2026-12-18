# ReleaseShield – Intelligent Software Release Risk Management

## Project Overview

ReleaseShield is a MERN stack-based web application designed to help software development teams monitor project health, manage software bugs, track security vulnerabilities, monitor dependencies, manage incidents, and assess software release readiness.

The application provides a centralized dashboard to view project information and evaluate release risks. It helps development teams identify potential issues before deployment and make informed release decisions based on the current project risk assessment.

## Key Features

### 1. Dashboard

- Displays an overview of project activities.
- Shows total projects, bugs, security issues, dependencies, incidents, and releases.
- Provides project health and release risk information.
- Displays recent release activity and summary statistics.

### 2. Project Management

- Create and manage software projects.
- Store project details and repository information.
- View project-specific information.
- Manage projects through the dashboard.

### 3. Bug Tracking

- Report and manage software bugs.
- Categorize bugs based on severity.
- Track bug status and environment.
- Monitor unresolved bugs.

### 4. Security Issues

- Record and manage security vulnerabilities.
- Classify security issues based on severity.
- Track issue status.
- Monitor unresolved security risks.

### 5. Dependency Management

- Maintain project dependency information.
- Track dependency details and versions.
- Monitor dependency-related information.

### 6. Security Checklist

- Manage security checklist items.
- Track completed and incomplete security requirements.
- Use checklist completion as part of release risk assessment.

### 7. Incident Management

- Record and manage software incidents.
- Track incident severity, environment, and status.
- Monitor unresolved production incidents.

### 8. Release Management

- Create and manage software releases.
- Calculate release risk using project-related information.
- Display release readiness status.
- Track blocked, ready, and deployed releases.
- Validate release readiness before deployment.

## Release Risk Assessment

ReleaseShield uses a centralized risk calculation service to evaluate project release readiness.

The risk assessment considers:

| Risk Factor                        | Score |
| ---------------------------------- | ----: |
| Critical Security Issue            |    25 |
| High Security Issue                |    15 |
| Medium Security Issue              |     7 |
| Low Security Issue                 |     3 |
| Critical Bug                       |    15 |
| High Bug                           |    10 |
| Medium Bug                         |     5 |
| Low Bug                            |     2 |
| Unresolved Production Incident     |    15 |
| Incomplete Security Checklist Item |    10 |

Resolved bugs and security issues are excluded from the risk calculation.

The maximum risk score is capped at 100.

### Release Readiness Categories

| Risk Score / Condition                                        | Release Status  |
| ------------------------------------------------------------- | --------------- |
| Critical unresolved bug or security issue, or risk score ≥ 50 | Blocked         |
| Risk score ≥ 25 and below 50                                  | Needs Attention |
| Risk score below 25 with no critical blocker                  | Ready           |

A release can be deployed only when the latest risk assessment indicates that it is Ready and no critical blocker exists.

## Technology Stack

### Frontend

- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend

- Node.js
- Express.js

### Database

- MongoDB
- Mongoose

### Authentication and Security

- JSON Web Token (JWT)
- bcryptjs
- Helmet
- CORS
- Express Rate Limit

### Development and Testing Tools

- Visual Studio Code
- CodeZero VS Code Extension
- Postman
- Git
- GitHub

## Application Architecture

ReleaseShield follows a structured client-server architecture.

1. **Frontend:** React provides the user interface and communicates with backend APIs.
2. **Backend:** Node.js and Express.js handle API requests, authentication, validation, and business logic.
3. **Database:** MongoDB stores project information and related records.
4. **Authentication:** JWT-based authentication protects application routes.
5. **Risk Engine:** A centralized service calculates project release risk and readiness.

### Project Structure

```text
ReleaseShield/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── .env                 # Local configuration; not committed
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│   ├── dashboard-overview.webp.png
│   ├── release-risk-overview.webp.png
│   ├── projects-management.png.png
│   ├── bug-tracking.png.png
│   ├── security-issues.png.png
│   ├── dependencies.png.png
│   ├── security-checklist.png.png
│   ├── incidents.png.png
│   └── releases.png.png
│
├── postman/
├── .gitignore
└── README.md
```

## Application Screenshots

The following screenshots show the different
