# TaskFlow — Système de Gestion de Tâches Collaboratif

Application full-stack de gestion de tâches collaborative construite avec **Laravel 12** (API REST + JWT) et **Angular 21** (Standalone Components + Signals).

## Architecture

```
┌──────────────┐     ┌────────────────┐     ┌─────────────────┐
│  Angular SPA │────▶│  Nginx (port   │────▶│  Laravel API    │
│  (port 4200) │     │  80, reverse   │     │  (PHP-FPM :9000)│
└──────────────┘     │  proxy)        │     └────────┬────────┘
                     └────────────────┘              │
                                                     ▼
                                            ┌─────────────────┐
                                            │  MySQL 8        │
                                            │  (port 33060)   │
                                            └─────────────────┘
```

## Fonctionnalités

- **Authentification JWT** — Inscription, connexion, déconnexion, rafraîchissement du token
- **Projets** — CRUD complet, code couleur, appartient au créateur
- **Tâches** — CRUD complet avec statut, priorité, date d'échéance, assignés (Many-to-Many)
- **Filtrage** — Filtrer les tâches par statut et priorité
- **Dashboard** — Résumé des tâches (total, terminées, en cours, en retard)
- **Autorisation** — Route Guards (Angular) + Middleware (Laravel)
- **Intercepteurs** — Ajout automatique du token JWT, gestion globale des erreurs 401

## Stack Technique

| Couche | Technologie |
|--------|-------------|
| Backend | Laravel 12, PHP 8.2, tymon/jwt-auth |
| Frontend | Angular 21, Standalone Components, Signals |
| Base de données | MySQL 8 |
| Style | Tailwind CSS v3 |
| Tests | PHPUnit (13 tests, 54 assertions) |
| Infrastructure | Docker, Docker Compose, Nginx |

---

## Démarrage Rapide avec Docker

### Prérequis
- Docker Desktop 4.x+
- Docker Compose v2+

### 1. Cloner et configurer
```bash
git clone <votre-url-repo>
cd taskflow
cp backend/.env.example backend/.env
```

### 2. Construire et démarrer tous les services
```bash
docker compose up -d --build
```

### 3. Générer les clés de l'application
```bash
# Générer la clé Laravel
docker compose exec backend php artisan key:generate

# Générer le secret JWT
docker compose exec backend php artisan jwt:secret --force
```

### 4. Exécuter les migrations et peupler la base
```bash
docker compose exec backend php artisan migrate --seed
```

### 5. Accéder à l'application
| Service | URL |
|---------|-----|
| Frontend (Angular) | http://localhost:8080 |
| API | http://localhost:8080/api |
| Serveur de dev Angular | http://localhost:4200 |
| MySQL | localhost:33060 |

### Identifiants par défaut (données de test)

**Équipe Développement :**
```
Email:    thomas.durand@entreprise.fr    (Lead Dev)
Email:    marie.lambert@entreprise.fr
Email:    lucas.martin@entreprise.fr
Email:    chloe.petit@entreprise.fr
Email:    alexandre.rousseau@entreprise.fr
Password: password
```

**Équipe RH :**
```
Email:    sophie.bernard@entreprise.fr   (Manager RH)
Email:    julie.moreau@entreprise.fr
Email:    pierre.leroy@entreprise.fr
Password: password
```

---

## Développement Local (Sans Docker)

### Backend (Laravel)

**Prérequis :** PHP 8.2+, Composer 2.x, MySQL 8 ou SQLite

```bash
cd backend

# Installer les dépendances
composer install

# Configurer l'environnement
cp .env.example .env
# Éditer .env : définir DB_*, APP_URL, FRONTEND_URL

# Générer les clés
php artisan key:generate
php artisan jwt:secret

# Exécuter les migrations avec les seeders
php artisan migrate --seed

# Démarrer le serveur de développement (port 8080 pour cohérence avec Docker)
php artisan serve --port=8080
```

> **Important :** Utilisez le port 8080 pour que `environment.ts` fonctionne identiquement en mode Docker et en mode manuel.

API disponible sur : `http://localhost:8080/api`

### Frontend (Angular)

**Prérequis :** Node.js 22+, npm 11+

```bash
cd frontend

# Installer les dépendances
npm install

# L'environnement est déjà configuré pour le port 8080
# (fonctionne avec Docker ET en mode manuel)

# Démarrer le serveur de dev
npm start
```

Application disponible sur : `http://localhost:4200`

---

## Exécuter les Tests

### Tests Backend (PHPUnit)
```bash
# Sans Docker
cd backend && php artisan test

# Avec Docker
docker compose exec backend php artisan test

# Exécuter une suite de tests spécifique
php artisan test --testsuite=Feature
php artisan test --filter=TaskCreationTest
```

**Couverture des tests :** 13 tests, 54 assertions
- `AuthenticationTest` — Inscription, connexion, déconnexion, profil, token
- `TaskCreationTest` — Création tâche (201), non autorisé (401), validation (422), assignés

---

## Points d'Accès API

### Authentification (Public)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Inscrire un nouvel utilisateur |
| POST | `/api/auth/login` | Connexion — retourne le token JWT |

### Authentification (Protégé)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/logout` | Invalider le token |
| POST | `/api/auth/refresh` | Rafraîchir le token JWT |
| GET | `/api/auth/me` | Obtenir l'utilisateur courant |

### Projets
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/projects` | Lister tous les projets |
| POST | `/api/projects` | Créer un projet |
| GET | `/api/projects/{id}` | Obtenir un projet avec ses tâches |
| PUT | `/api/projects/{id}` | Modifier un projet |
| DELETE | `/api/projects/{id}` | Supprimer un projet |

### Tâches
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/tasks` | Lister les tâches (filtres : `?status=pending&priority=high`) |
| POST | `/api/tasks` | Créer une tâche |
| GET | `/api/tasks/{id}` | Obtenir les détails d'une tâche |
| PUT | `/api/tasks/{id}` | Modifier une tâche |
| PATCH | `/api/tasks/{id}/status` | Modifier uniquement le statut |
| DELETE | `/api/tasks/{id}` | Supprimer une tâche |
| POST | `/api/tasks/{id}/assign` | Assigner des utilisateurs à une tâche |

### Dashboard
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/dashboard` | Statistiques résumées + tâches récentes |

---

## Variables d'Environnement

### Backend (`backend/.env`)
```env
APP_ENV=local
APP_KEY=                    # Généré par : php artisan key:generate
APP_DEBUG=true
APP_URL=http://localhost

DB_CONNECTION=mysql
DB_HOST=mysql               # Utiliser 'localhost' sans Docker
DB_PORT=3306
DB_DATABASE=taskflow
DB_USERNAME=taskflow_user
DB_PASSWORD=taskflow_pass

JWT_SECRET=                 # Généré par : php artisan jwt:secret

FRONTEND_URL=http://localhost:4200
```

### Docker racine (`.env` — surcharge optionnelle)
```env
DB_ROOT_PASSWORD=root_secret
DB_DATABASE=taskflow
DB_USERNAME=taskflow_user
DB_PASSWORD=taskflow_pass
APP_KEY=                    # Après key:generate
JWT_SECRET=                 # Après jwt:secret
```

---

## Structure du Projet

```
TaskFlow API/
├── backend/                    # API Laravel 12
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/    # Auth, Project, Task, Dashboard, User
│   │   │   ├── Requests/           # Validation des formulaires (Auth, Project, Task)
│   │   │   └── Resources/          # Ressources API (User, Project, Task)
│   │   └── Models/                 # User, Project, Task
│   ├── database/
│   │   ├── migrations/             # 4 migrations (users, projects, tasks, task_user)
│   │   ├── factories/              # Factories User, Project, Task
│   │   └── seeders/                # DatabaseSeeder (8 utilisateurs + projets + tâches)
│   ├── routes/api.php              # Toutes les routes API
│   ├── tests/Feature/              # Tests Auth + Task (13 tests)
│   └── Dockerfile
│
├── frontend/                   # SPA Angular 21
│   ├── src/app/
│   │   ├── core/
│   │   │   ├── guards/             # authGuard (CanActivateFn)
│   │   │   ├── interceptors/       # Intercepteurs auth + error
│   │   │   ├── models/             # Interfaces User, Project, Task
│   │   │   └── services/           # Auth, Project, Task, Dashboard, User
│   │   ├── store/                  # AuthStore, TaskStore, ProjectStore (Signals)
│   │   ├── features/
│   │   │   ├── auth/               # Composants Login + Register
│   │   │   ├── dashboard/          # Statistiques résumées
│   │   │   ├── projects/           # Vues Liste + Détail
│   │   │   └── tasks/              # Liste (filtres) + Card + Formulaire
│   │   └── shared/                 # Composant Navbar
│   └── Dockerfile
│
├── nginx/
│   └── nginx.conf              # Configuration du reverse proxy
├── docker-compose.yml
└── README.md
```

---

## Référence des Commandes Docker

```bash
# Démarrer tous les services
docker compose up -d

# Arrêter tous les services
docker compose down

# Voir les logs
docker compose logs -f backend
docker compose logs -f frontend

# Exécuter des commandes artisan
docker compose exec backend php artisan migrate:fresh --seed
docker compose exec backend php artisan test
docker compose exec backend php artisan route:list

# Reconstruire un service spécifique
docker compose up -d --build backend

# Accéder au CLI MySQL
docker compose exec mysql mysql -u taskflow_user -ptaskflow_pass taskflow
```
