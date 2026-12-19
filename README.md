# Budgie

A budget tracker that never asks for your bank login

## Overview

Budgie is a personal budgeting tool designed to help individuals easily track their spending, manage income, and stay on top of their finances. It simplifies the process of organizing transactions and provides clear insights into financial habits, empowering users to make better financial decisions.

## Technologies

- **Backend**: .NET Core API
- **Database**: PostgreSQL
- **Frontend**: Next.js, React and TypeScript, with TanStack Query
- **Styling**: Tailwind CSS
- **Authentication**: JWT Authentication
- **Hosting**: none at the moment; the demo server was shut down in December 2026

## Features

- Track and manage personal income and expenses
- Categorize transactions for better financial organization
- View insights and trends on spending habits
- Easy-to-use interface for budgeting and financial planning
- Secure authentication using JWT

## Privacy

- No ads, analytics or scripts from other companies.
- Transactions from a connected bank are fetched when they're needed, and never stored or logged. From Up they go
  straight to the browser. From New Zealand banks they come through [Akahu](https://www.akahu.nz), and pass through
  Budgie's server, because Akahu doesn't accept requests from browsers.
- If you choose a category for a bank transaction, Budgie keeps the choice and the bank's id for the transaction, and
  nothing else about it.
- Bank keys are encrypted before they're stored, and passwords are hashed.
- Deleting your account deletes everything it holds.

The app's privacy page lists everything that's kept, and what isn't protected. Change
`Client/src/app/(site)/privacy/page.tsx` whenever that changes.

## Run it yourself

This needs only Docker. It keeps its data in a Docker volume, has no sample users, and can only be opened from the
same computer.

```bash
git clone https://github.com/liam-e/budgie && cd budgie
printf 'DB_PASSWORD=%s\nSECRET_KEY=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -base64 48)" > .env
docker compose up -d --build
```

Then open http://localhost:3000. Keep `.env`: without its `SECRET_KEY`, a stored bank key can't be read.

### Connect a New Zealand bank

1. Make a profile at [my.akahu.nz](https://my.akahu.nz). On its Developers page, create a personal app. It's free, and
   gives access to your own accounts only, from two years back.
2. On the same page, next to Accounts, choose Add, then your bank.
3. In Budgie, choose Add data, then Connect a bank, paste in the two tokens, and tick your accounts.

Akahu refreshes the data about once a day.

With several accounts, Budgie leaves out money moved between them. Akahu doesn't say where money went, so this is a
guess: the same amount out of one and into another within three days, and not a purchase. Choose a category for the
transaction if the guess is wrong.

### Update

```bash
git pull && docker compose up -d --build
```

The database's tables are updated when it starts. Back it up first:
`docker compose exec db pg_dump -U postgres budgie > budgie.sql`. That file holds your transactions, so keep it safe.

### Images

`.github/workflows/images.yml` tests each push to `master`, then publishes `ghcr.io/liam-e/budgie-api` and
`ghcr.io/liam-e/budgie-client`. The client's image expects the API at `http://api:8080`.

## Development setup

### Prerequisites

- .NET Core 8 SDK (version 8 or higher)
- Node.js (version 22 or higher)
- PostgreSQL

### To run in the app in development mode:

1. Clone this repository:

   ```bash
   git clone https://github.com/liam-e/budgie
   cd budgie
   ```

2. Set up the backend (API):

   - Restore dependencies:
     ```bash
     dotnet restore
     ```
   - Set up the database in PostgreSQL and update the connection string in `appsettings.Development.json`.
   - Run the backend API on http://localhost:5000:
     ```bash
     ./run.sh
     ```

3. Set up the frontend (Next.js app):

   - Navigate to the frontend folder:
     ```bash
     cd Client/
     ```
   - Install dependencies:
     ```bash
     npm install
     ```
   - Start the frontend:
     ```bash
     npm run dev
     ```

4. The application should now be running locally at [http://localhost:3000/](http://localhost:3000/).

## Development

### Backend

The backend is built using .NET Core API, and it is responsible for handling transactions, user authentication, and interacting with the database. You can find the backend code in the `Budgie.API` folder.

To change the tables, change the models, then make a migration and read it before you commit it. Budgie runs new ones
when it starts:

```bash
dotnet tool install --global dotnet-ef --version 9.0.0
cd Budgie.API && dotnet ef migrations add <Name>
```

Run the tests with `dotnet test Budgie.sln`. They need Docker.

### Frontend

The frontend is a Next.js app in the `Client` folder. Its server passes `/api` on to the backend, at `API_URL` (see `.env.example`; the default is http://localhost:5000). Check a change with:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

The look is neo-brutalist: yellow pages, white panels, lime buttons, black strokes and hard shadows. The colours and shared styles are in `src/app/globals.css`, and the mascot is `src/components/Budgie.tsx`.

## Links

- [Source Code](https://github.com/liam-e/budgie)

![Budgie Screenshot](budgie-screenshot.jpg)
