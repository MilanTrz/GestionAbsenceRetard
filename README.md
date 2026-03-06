# GestionAbsencesRetards

> A SvelteKit application for managing student absences and tardiness


## 🚀 Project Overview

**GestionAbsencesRetards** is a web-based tool designed for schools and administrators to track, report, and analyse student absences and late arrivals. The application provides a clean, responsive interface with role‑based views for managers, secretaries, teachers and students.

Built using:

- **SvelteKit** with TypeScript for the front-end
- **Node.js** (Vite) for bundling and development
- **Playwright** & **Vitest** for end-to-end and unit testing
- A simple **API server** in `src/server` that handles data operations (currently file-based / mock)

> This repository is part of a university project (SAE) created in March 2026.


## 🛠 Features

- Authentication and role-based routing (admin, manager, secretary, teacher, student)
- Import/Export CSV of users, absences, and tardiness
- Interactive dashboards with charts
- Attendance history and statistics per formation / group
- Notification system for students and staff
- Configurable reasons and semesters


## 📁 Repository Structure

```
src/
├─ lib/           # reusable components & utilities
├─ routes/        # SvelteKit pages & endpoints
├─ server/        # backend helpers and mock DB
├─ store/         # Svelte writable stores
├─ models/        # TypeScript models & types
```

Other top-level files include configuration for ESLint, Playwright, Vitest and Vite.


## 💻 Getting Started

### Prerequisites

- Node.js ≥ 18 (LTS)
- npm or yarn

### Installation

```bash
# clone the repository
git clone https://forge.univ-lyon1.fr/nexus-portal/gestion-des-absences/gestionabsencesretards.git
cd gestionabsencesretards

# install dependencies
npm install   # or yarn
```

### Development

Start the dev server with live reload:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. API endpoints are proxied from `src/routes/api`.


## ⚙️ Configuration

Most settings are managed via environment variables in a `.env` file at the project root. Examples:

```
VITE_API_BASE=/api
```

(add any additional variables your deployment requires)


## ✅ Testing

Run unit and integration tests (Vitest + SvelteKit):

```bash
npm run test
```

Launch end-to-end suites with Playwright:

```bash
npm run test:e2e
```


## 📦 Building for Production

```bash
npm run build
```

The output is placed in `build/` and can be served by any static host or Node server.


## 📣 Usage Examples

The application is primarily a browser UI. After logging in, users are redirected depending on their role:

1. **Manager** – full access, user management, imports/exports, statistics.
2. **Secretary** – record absences, view group lists, print convocations.
3. **Teacher** – mark attendance, see their courses.
4. **Student** – view own absence history and notifications.

See `src/routes` for route names and API endpoints.

### 🌐 Live Application

The application is available at **https://nexus.tiakin.fr**

**Test Accounts by Role:**

| Login | Password | Role | Description |
|-------|----------|------|-------------|
| p2537184 | test | **Étudiant** | Student account |
| p2502231 | test | **Administrateur** | Administrator account |
| p2594348 | test | **Resp. & Ense.** | Manager & Teacher account |
| p2594349 | test | **Enseignant** | Teacher account |
| p2594351 | test | **Secrétariat** | Secretary account |


## 👥 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repo and create a feature branch.
2. Run tests locally and ensure they pass.
3. Submit a merge request with a clear description.

Linting is configured via ESLint. Run `npm run lint` before committing.


## 📄 License

This project is released under the **MIT License**. See [LICENSE](LICENSE) for details.


## 🗺 Roadmap

- Switch to a real database (PostgreSQL / SQLite)
- Add email/sms notifications
- Improve mobile layout
- Deploy to a public URL


## 🧑‍🤝‍🧑 Authors & Acknowledgments

Developed by students of Université Lyon 1 for the Semestre 5 SAE project.

Special thanks to the teaching staff and peers who provided feedback.


---

*Last updated: March 2026*
