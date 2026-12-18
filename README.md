# ReleaseShield - Intelligent Software Release Risk Management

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

| Risk Score / Condition                                         | Release Status  |
| -------------------------------------------------------------- | --------------- |
| Critical unresolved bug or security issue, or risk score >= 50 | Blocked         |
| Risk score >= 25 and below 50                                  | Needs Attention |
| Risk score below 25 with no critical blocker                   | Ready           |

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
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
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

Note: The `.env` file is created locally inside the backend folder and is excluded from GitHub.

## Application Screenshots

### Dashboard Overview

![ReleaseShield Dashboard](screenshots/dashboard-overview.webp.png)

### Release Risk Overview

![Release Risk Overview](screenshots/release-risk-overview.webp.png)

### Projects Management

![Projects Management](screenshots/projects-management.png.png)

### Bug Tracking

![Bug Tracking](screenshots/bug-tracking.png.png)

### Security Issues

![Security Issues](screenshots/security-issues.png.png)

### Dependencies

![Dependencies](screenshots/dependencies.png.png)

### Security Checklist

![Security Checklist](screenshots/security-checklist.png.png)

### Incidents

![Incidents](screenshots/incidents.png.png)

### Releases

![Releases](screenshots/releases.png.png)

## Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/keerthikareddy2325-stack/ReleaseShield.git
cd ReleaseShield
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Use your own secure credentials. Do not upload the `.env` file to GitHub.

Start the backend:

```bash
node server.js
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

### 4. Build and Lint

To build the frontend:

```bash
cd frontend
npm run build
```

To check frontend code quality:

```bash
npm run lint
```

## API Modules

The backend provides REST API routes for the following modules:

| Module             | API Prefix              |
| ------------------ | ----------------------- |
| Authentication     | `/api/auth`             |
| Projects           | `/api/projects`         |
| Dependencies       | `/api/dependencies`     |
| Security Issues    | `/api/security-issues`  |
| Bug Tracking       | `/api/bugs`             |
| Risk Assessments   | `/api/risk-assessments` |
| Security Checklist | `/api/checklists`       |
| Incidents          | `/api/incidents`        |
| Releases           | `/api/releases`         |
| Dashboard          | `/api/dashboard`        |

## Authentication and Security

- JWT-based authentication.
- Password hashing using bcryptjs.
- Protected API routes.
- Project ownership checks.
- Security headers using Helmet.
- CORS configuration.
- API rate limiting.
- Environment variables for sensitive configuration.

## API Testing

Postman was used during development to send API requests and inspect backend responses.

The application includes API workflows for authentication, project management, bug tracking, security issues, dependencies, checklists, incidents, risk assessment, releases, and dashboard information.

## AI-Assisted Development - CodeZero

CodeZero, a VS Code extension, was used as an AI-assisted development tool during the development and review of ReleaseShield.

The following activities were performed:

### Activity 1: Backend Architecture and Data Integrity Review

**Task:** Review the backend architecture and examine project deletion behavior.

**How CodeZero Helped:**

- Reviewed routes, controllers, models, middleware, and services.
- Traced the project deletion workflow.
- Identified a potential data-integrity issue involving related project records.

**Independent Verification:**

- Reviewed the project deletion controller.
- Checked the models that reference projects.
- Verified that project deletion does not currently perform cascade deletion.

**Outcome:** Identified a data-integrity improvement for future development.

### Activity 2: Release Risk and Deployment Workflow Analysis

**Task:** Review the release risk calculation and deployment workflow.

**How CodeZero Helped:**

- Examined the centralized risk calculation service.
- Reviewed release creation and update operations.
- Analyzed deployment readiness checks.
- Identified possible improvements in risk data consistency and deployment handling.

**Independent Verification:**

- Reviewed the risk engine and release controller.
- Traced how the latest risk assessment is checked before deployment.

**Outcome:** Improved understanding of release readiness logic and identified areas for future improvement.

### Activity 3: Authentication and Authorization Security Audit

**Task:** Review authentication, JWT handling, authorization, and security practices.

**How CodeZero Helped:**

- Examined authentication middleware and controllers.
- Reviewed password handling and JWT validation.
- Identified potential security improvements related to token validation, authorization, logging, and error handling.

**Independent Verification:**

- Reviewed the reported authentication and authorization code locations.
- Examined the distinction between authentication and role-based authorization.

**Outcome:** Identified security improvements for strengthening application authentication and access control.

### Activity 4: Testing and Validation Coverage Review

**Task:** Review automated testing coverage, input validation, and error handling.

**How CodeZero Helped:**

- Inspected backend and frontend testing configuration.
- Checked the available testing scripts and dependencies.
- Identified the absence of a dedicated automated testing framework.
- Reviewed validation and error-handling coverage across the application.
- Generated a manual testing checklist covering all eight application modules.

**Independent Verification:**

- Checked the backend `package.json` test script.
- Verified that the existing `testMongo.js` file is a manual diagnostic script, not an automated test suite.
- Reviewed the frontend build and lint scripts.
- Confirmed that build and lint checks do not replace functional API testing.

**Outcome:** Identified testing and validation gaps and documented areas where automated testing can be introduced in future development.

## Current Limitations

- No dedicated automated testing framework is currently implemented.
- Project deletion does not automatically delete related records.
- Risk calculation logic is repeated in some backend controllers.
- Dependency information is not currently included in the release risk score.
- Authentication and authorization can be strengthened further.
- Additional input validation and error-handling improvements are possible.

## Future Enhancements

- Implement automated backend API tests.
- Introduce frontend component and integration testing.
- Improve project deletion using safe data-integrity mechanisms.
- Centralize release risk calculations.
- Include dependency vulnerabilities in release risk assessment.
- Strengthen JWT validation and role-based authorization.
- Improve monitoring and reporting capabilities.
- Add notifications for important release and security events.

## Conclusion

ReleaseShield provides a centralized platform for monitoring software project health, managing bugs and security issues, tracking dependencies, maintaining security checklists, handling incidents, and assessing release readiness.

The application demonstrates how MERN stack technologies can be used to support software development teams in identifying risks and making informed release decisions.

CodeZero was used as an AI-assisted development and review tool for backend architecture analysis, release risk evaluation, authentication security review, and testing coverage analysis. The findings were reviewed against the existing source code and documented as improvement opportunities.

The project helped demonstrate practical full-stack development, REST API integration, database management, authentication, and AI-assisted software development practices.

---

**GitHub Repository:**  
https://github.com/keerthikareddy2325-stack/ReleaseShield
