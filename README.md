# StocksApp

> Una moderna **web application** per l'analisi e il monitoraggio dei dati borsistici in tempo reale, con supporto per l'**intelligenza artificiale** e il **salvataggio articoli** su database cloud.

![Angular](https://img.shields.io/badge/Angular-18.2-red?logo=angular)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-yellowgreen)

---

## 📋 Sommario

- [Caratteristiche](#-caratteristiche)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installazione](#-installazione)
- [Configurazione](#-configurazione)
- [Utilizzo](#-utilizzo)
- [Struttura del Progetto](#-struttura-del-progetto)
- [Deployment](#-deployment)
- [API Endpoints](#-api-endpoints)
- [Licenza](#-licenza)

---

## 🎯 Caratteristiche

✨ **Frontend**
- Dashboard interattiva per visualizzare quotazioni borsistiche in tempo reale
- Integrazione con **Alpha Vantage API** per dati di borsa live
- **Analisi AI** supportata da OpenRouter per sentiment analysis su articoli/azioni
- Autenticazione admin per area riservata
- Salvataggio e gestione di articoli personali
- Interfaccia responsive (mobile-friendly)
- Sistema di temi (chiaro/scuro)

💾 **Backend**
- Azure Functions per API serverless
- Azure Cosmos DB per persistenza dati
- Gestione CRUD completa per articoli
- Integrazione con AI models tramite OpenRouter
- Sistema di logging e error handling

---

## 🛠 Tech Stack

| Layer | Tecnologie |
|-------|-----------|
| **Frontend** | Angular 18, TypeScript 5.5, RxJS, SCSS |
| **Backend** | Azure Functions (Node.js), Azure Cosmos DB |
| **APIs** | Alpha Vantage (stock data), OpenRouter (AI analysis) |
| **DevOps** | Azure Static Web Apps, GitHub Actions |
| **Auth** | Session-based (admin panel) |

---

## 📦 Prerequisites

- **Node.js** >= 18.0.0 (`node -v` per verificare)
- **npm** >= 9.0.0 (`npm -v` per verificare)
- **Angular CLI** 18.x (`npm install -g @angular/cli`)
- *(Opzionale)* **Azure Functions Core Tools** per deployment locale
- Account su:
  - [Alpha Vantage](https://www.alphavantage.co/api#) (API key gratuita)
  - [OpenRouter](https://openrouter.ai/) (API key gratuita)
  - [Azure](https://azure.microsoft.com/) (Cosmos DB, Static Web Apps)

---

## 🚀 Installazione

### 1. Clone il repository

```bash
git clone https://github.com/tuousername/stocksApp.git
cd stocksApp
```

### 2. Installa dipendenze frontend

```bash
npm install
```

### 3. Installa dipendenze backend

```bash
cd api
npm install
cd ..
```

### 4. Configura le variabili d'ambiente

Crea un file `api/local.settings.json` con i tuoi dati (vedi sezione [Configurazione](#-configurazione)).

---

## ⚙️ Configurazione

### 4.1 Configurazione Frontend

Modifica `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://www.alphavantage.co/query',
  apiKey: 'KEY_DA_AGGIUNGERE',  // ← Alpha Vantage API key
  aiApiUrl: '/api/ai-analysis',
  aiApiKey: 'KEY_DA_AGGIUNGERE', // ← OpenRouter API key
  aiModel: 'deepseek/deepseek-chat-v3-0324:free',
  articlesApiUrl: '/api/articles',
  useLocalStorage: false,
  syncInterval: 60000,
  
  // Cosmos DB configuration
  cosmosDb: {
    endpoint: 'https://your-cosmos-instance.documents.azure.com:443/',
    key: 'KEY_DA_AGGIUNGERE',  // ← Cosmos DB primary key
    databaseId: 'StocksAppDB',
    containerId: 'Articles'
  }
};
```

### 4.2 Configurazione Backend

Crea `api/local.settings.json`:

```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "",
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "COSMOS_ENDPOINT": "https://your-cosmos-instance.documents.azure.com:443/",
    "COSMOS_KEY": "KEY_DA_AGGIUNGERE",
    "COSMOS_DATABASE": "StocksAppDB",
    "COSMOS_CONTAINER": "Articles",
    "COSMOS_CONNECTION_STRING": "AccountEndpoint=https://your-cosmos-instance.documents.azure.com:443/;AccountKey=KEY_DA_AGGIUNGERE;",
    "ALPHA_VANTAGE_API_KEY": "KEY_DA_AGGIUNGERE",
    "OPENROUTER_API_KEY": "KEY_DA_AGGIUNGERE"
  }
}
```

### 4.3 Dove ottenere le chiavi

1. **Alpha Vantage**: https://www.alphavantage.co/api#
2. **OpenRouter**: https://openrouter.ai/keys
3. **Cosmos DB**: Azure Portal → Account Cosmos DB → Keys

> ⚠️ **IMPORTANTE**: Non commettere mai `local.settings.json` o variabili d'ambiente reali su Git. Utilizza sempre placeholder come `KEY_DA_AGGIUNGERE`.

---

## 💻 Utilizzo

### Development Server

```bash
npm start
```

Naviga a `http://localhost:4200/`. L'app si ricaricherà automaticamente al salvataggio dei file.

#### Con API locale (Azure Functions)

```bash
# Terminal 1: Frontend
npm start

# Terminal 2: Backend API
cd api
func start
```

### Build per Production

```bash
npm run build
```

Gli artefatti saranno salvati nella directory `dist/`.

### Test

```bash
npm test
```

Esegue i test unitari via Karma.

### Watch Mode

```bash
npm run watch
```

Ricompila in watch mode durante lo sviluppo.

---

## 📁 Struttura del Progetto

```
stocksApp/
├── src/                          # Frontend Angular
│   ├── app/
│   │   ├── stock.service.ts      # Servizio per Alpha Vantage API
│   │   ├── ai-analysis.service.ts # Servizio OpenRouter AI
│   │   ├── auth.service.ts       # Autenticazione admin
│   │   ├── description.service.ts # Gestione articoli
│   │   ├── login/                # Pagina login
│   │   ├── admin/                # Area admin
│   │   ├── stock-chart/          # Visualizzazione grafici
│   │   ├── ai-stock-analysis/    # Panel analisi AI
│   │   └── header/, footer/, ...
│   ├── environments/             # Config per dev/prod
│   ├── styles/                   # SCSS globali
│   └── main.ts
│
├── api/                          # Backend Azure Functions
│   ├── stock-data/               # Endpoint stock data
│   ├── ai-analysis/              # Endpoint AI analysis
│   ├── articles-get/             # GET /api/articles
│   ├── article-get/              # GET /api/articles/:id
│   ├── article-post/             # POST /api/articles
│   ├── article-put/              # PUT /api/articles/:id
│   ├── article-delete/           # DELETE /api/articles/:id
│   ├── health/                   # Health check
│   ├── init-db/                  # Inizializzazione DB
│   ├── db-config.js              # Config Cosmos DB
│   ├── db-init.js                # Setup DB
│   ├── local.settings.json       # Config locale (NON commettere!)
│   └── package.json
│
├── swa-db-connections/           # Config SWA Database
├── public/                        # Asset statici
├── angular.json                  # Config Angular
├── tsconfig.json                 # Config TypeScript
├── proxy.conf.json               # Proxy per dev
├── staticwebapp.config.json      # Config Azure SWA
└── README.md                     # Questo file
```

---

## 🌐 Deployment

### Option 1: Azure Static Web Apps (Consigliato)

1. Esegui il build:
   ```bash
   npm run build
   ```

2. Configura Azure Static Web Apps via GitHub Actions (`staticwebapp.config.json`)

3. Deploy automatico su push a main:
   ```bash
   git push origin main
   ```

### Option 2: Local Azure Functions Emulator

```bash
cd api
func start
```

Visita `http://localhost:7071/api/...`

### Option 3: Docker

*(Da implementare: Dockerfile consigliato per containerizzazione)*

---

## 📡 API Endpoints

### Stock Data

**GET** `/api/stock-data?symbol=AAPL&function=GLOBAL_QUOTE`
- Recupera dati in tempo reale dall'API Alpha Vantage
- **Parametri**: `symbol` (es. AAPL, MSFT, GOOGL), `function` (GLOBAL_QUOTE, etc.)

### AI Analysis

**POST** `/api/ai-analysis`
```json
{
  "prompt": "Analizza il sentiment di questo articolo..."
}
```
- Utilizza OpenRouter per analisi con AI

### Articoli

**GET** `/api/articles`
- Recupera tutti gli articoli salvati

**GET** `/api/articles/:id`
- Recupera un articolo specifico

**POST** `/api/articles`
```json
{
  "title": "Titolo articolo",
  "description": "Contenuto",
  "tags": []
}
```

**PUT** `/api/articles/:id`
- Aggiorna un articolo

**DELETE** `/api/articles/:id`
- Cancella un articolo

---

## 🔒 Sicurezza

- Credenziali API **non commettere** nel repository
- Credenziali di produzione configurate via **Azure Key Vault**
- Admin password memorizzata con **SHA-256 hashing + salt**
- CORS configurato su Azure Static Web Apps
- Session-based auth per area admin

---

## 🐛 Troubleshooting

### "API rate limit exceeded"
- Alpha Vantage limita a 5 richieste/min (free tier)
- Considera l'upgrade o attendi prima di fare nuove richieste

### "CORS error"
- Verifica la configurazione di `proxy.conf.json` in local dev
- Su Azure, controlla `staticwebapp.config.json`

### "Cannot connect to Cosmos DB"
- Verifica credenziali in `local.settings.json`
- Assicurati che l'endpoint sia raggiungibile
- Controlla firewall/networking su Azure

---

## 📝 Licenza

Questo progetto è distribuito sotto licenza **MIT**. Vedi [LICENSE](LICENSE) per dettagli.

---

## 🤝 Contribuire

I contributi sono benvenuti! Per contribuire:

1. **Fork** il repository
2. Crea un branch feature (`git checkout -b feature/AmazingFeature`)
3. Commit i tuoi cambiamenti (`git commit -m 'Aggiungi una feature fantastica'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Apri una **Pull Request**

### Guidelines

- Segui Angular style guide
- Scrivi component nel modello standalone (Angular 18+)
- Aggiungi tests per nuove feature
- Documenta le API pubbliche

---

## 📞 Supporto

Hai domande o problemi? 
- 📧 Apri una [Issue](https://github.com/tuousername/stocksApp/issues)
- 💬 Consulta la documentazione di [Angular](https://angular.io) e [Azure Functions](https://docs.microsoft.com/azure/azure-functions)

---

## 📚 Risorse Esterne

- [Angular Documentation](https://angular.io)
- [Azure Functions Guide](https://docs.microsoft.com/azure/azure-functions)
- [Azure Cosmos DB](https://docs.microsoft.com/azure/cosmos-db)
- [Alpha Vantage API](https://www.alphavantage.co)
- [OpenRouter AI](https://openrouter.ai)

---

**Fatto con ❤️ da Francesco Dramisino**
