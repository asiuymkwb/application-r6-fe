# Rainbow Six Siege Tournament Manager - Frontend

## Overview Progetto

Tom Clancy's Rainbow Six Siege è un videogioco FPS Tattico 5v5, ed è uno dei titoli più acclamati nel mondo degli E-Sports. Nel gioco, le squadre si scontano su delle mappe predefinite, dove lo scopo è disinnescare una bomba o difenderla. Mentre nel base game la partita viene contata come vinta a 5 punti, nelle partite competitive si arriva a 7.

## Dove iniziare

### 1. Clonare il progetto da GitHub

### 2. Installare le dipendenze

`npm i`

### 3. Configurare connessione al database nel file .env.local

`VITE_BACKEND_URL={localhost}`

### 4. Far partite il progetto in locale

`npm run dev`

### NOTA

Il Backend deve essere aperto ed attivo per poter far funzionare l'applicativo

# Struttura del Progetto

```

application-r6-fe/
├── public/                                 # Img utilizzate nel frontend
├── src/
│   ├── main.tsx                            # Entry point React
│   ├── App.tsx                             # Root app
│   ├── index.css
│   ├── components/                         # Componenti shadcn/ui
│   ├── layout/
│   │   └── MainLayout.tsx                  # Layout base dell'app
│   ├── lib/
│   ├── features/
│   │   ├── app/
│   │   │   ├── AppProvider.tsx             # Context globale, azioni principali di tutta l'app
│   │   │   ├── app.service.ts
│   │   │   └── app.type.ts
│   │   ├── teams/
│   │   │   ├── team.service.ts             # Chiamate API teams + helper icone
│   │   │   └── team.type.ts                # Tipi Team/ServerTeam
│   │   ├── tournaments/
│   │   │   ├── CreateTournamentModal.tsx   # Modal creazione torneo
│   │   │   ├── tournament.service.ts       # Chiamate API tornei/bracket
│   │   │   └── tournament.type.ts
│   │   ├── matches/
│   │   │   ├── match.service.ts            # Chiamate API match/risultati
│   │   │   └── match.type.ts
│   │   └── maps/
│   │       ├── map.service.ts              # Visualizzazione immagini mappe
│   │       └── map.type.ts
│   └── pages/
│       ├── Dashboard.tsx
│       ├── TeamsPage.tsx                   # Gestione team (create/edit/delete)
│       ├── TournamentsPage.tsx             # Lista tornei
│       └── TournamentDetailPage.tsx        # Dettaglio torneo + bracket + risultati
│
├── .env.example*                           # Config locale ambiente  *(da cofigurare)
├── package.json
├── tsconfig.app.json
├── vite.config.ts
└── README.md                               # Questo file

```

```
## Licenza

MIT
```
