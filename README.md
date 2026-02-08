# 📅 Daily Report App

Une application web complète (Fullstack) pour gérer et générer des rapports de stage hebdomadaires.
Elle permet de saisir ses tâches quotidiennes, de les noter, et de générer automatiquement un rapport Markdown (.md) complet à la fin de chaque semaine.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-stable-green.svg)

## ✨ Fonctionnalités

- **Dashboard Hebdomadaire** : Visualisation claire des tâches groupées par semaine de stage.
- **Rapport Quotidien** : Formulaire de saisie avec support du **Markdown** et notation sur 10.
- **Mode Édition** : Possibilité de modifier un rapport existant en cas d'erreur.
- **Anticipation** : Création automatique de la semaine suivante le week-end.
- **Export Automatique** : Génération d'un fichier `.md` propre prêt à être envoyé au tuteur.
- **Configuration Dynamique** : Fichier de config simple pour changer le nom de l'étudiant et la date de début.

## 🛠️ Stack Technique

- **Backend** : [NestJS](https://nestjs.com/) (Node.js framework)
- **Frontend** : [Next.js](https://nextjs.org/) (React framework) + Tailwind CSS
- **Base de données** : PostgreSQL
- **ORM** : Prisma

---

## 🚀 Installation et Lancement (Pas à Pas)

Suivez ces étapes pour lancer le projet sur votre machine.

### 1. Prérequis

Assurez-vous d'avoir installé :
- [Node.js](https://nodejs.org/) (v18 ou supérieur)
- [Docker Desktop](https://www.docker.com/) (pour la base de données)
- [pnpm](https://pnpm.io/) (optionnel, sinon utilisez `npm`)

### 2. Configuration de la Base de Données

À la racine du projet, lancez le fichier Docker Compose pour démarrer PostgreSQL :

```bash
docker-compose up -d
```

### 3.Ouvrez un terminal et naviguez vers le dossier backend :

```bash
cd backend
npm install # ou pnpm install
```

#### !! Renommez le fichier ```.env.example``` en ```.env``` !!

#### Configurez la base de données avec Prisma :
```bash
# Génère le client Prisma
npx prisma generate

# Pousse le schéma vers la base de données
npx prisma db push
```

#### Démarrez le serveur Backend :
```bash
npm run start:dev
```

#### Le backend tourne maintenant sur http://localhost:3000

### 4. Installation du Frontend
#### Ouvrez un nouveau terminal (gardez le backend ouvert) et allez dans le frontend :
```bash
cd frontend
npm install # ou pnpm install
```

#### Démarrez le serveur Frontend :
```bash
npm run dev # ou pnpm dev
```

#### Le frontend tourne maintenant sur http://localhost:3001

### ⚙️ Personnalisation
#### Vous pouvez modifier le nom de l'étudiant et la date de début de stage sans toucher au code complexe.

#### Ouvrez le fichier : ```frontend/src/config.ts```

```typescript
export const CONFIG = {
  studentName: "VOTRE NOM", // Changez ceci
  startDate: "2026-02-02T00:00:00.000Z", // Date du début du stage (02/02/2026 by default) Format AAAA-MM-JJ
  apiBaseUrl: "http://localhost:3000",  // URL Backend
};
```

# Développé par EVRARD Kyllian