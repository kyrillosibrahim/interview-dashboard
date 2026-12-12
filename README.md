# Interview Dashboard

An admin dashboard for managing clients, CV screening results and hologram interview avatars of an HR interview platform.

![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-7.8-B7178C?style=flat-square&logo=reactivex&logoColor=white)

## ✨ Features

- Login (phone and password) with JWT stored client-side and a route guard
- Dashboard overview with the latest registered users
- Clients management: list, view, edit and delete (with delete confirmation)
- CV results page backed by the API
- Hologram setup: create, list and delete hologram avatars
- Hologram evaluations page
- Notifications and profile pages
- Shared layout shell with nested routes

## 🧰 Tech Stack

- Angular 21 (standalone components, router, HttpClient)
- TypeScript, RxJS

## 🚀 Getting Started

```bash
npm install
npm start        # ng serve, http://localhost:4200
npm run build    # production build
```

## ⚙️ Configuration

The app expects a compatible REST API (auth, users, cv-results, holograms). Set the URLs in `src/environments/environment.ts`:

- `apiUrl` - default `http://localhost:3000/api`
- `mainSiteUrl` - default `http://localhost:5200`

## 📁 Project Structure

```
src/app/
  layout/  login/  dashboard/  clients/  profile/  notifications/
  cv-results/  hologram-setup/  hologram-evaluations/
  services/        api, auth, auth.guard
```

## 👤 Author

**Kyrillos Ibrahim** - Front-End Developer (Angular)

- GitHub: [kyrillosibrahim](https://github.com/kyrillosibrahim)
- LinkedIn: [Kyrillos Ibrahim](https://www.linkedin.com/in/kyrillos-ibrahim-259217255/)
