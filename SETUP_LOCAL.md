# SETUP GUIDE - Configurazione Ambiente Locale

> **⚠️ NOTA IMPORTANTE**: Questo file contiene istruzioni per configurare le chiavi API a livello locale. 
> **Non commettere mai le credenziali reali in Git** – sono già escluse da `.gitignore`.

## 1. Configurazione Frontend

### Passo 1: Copia il file di configurazione

```bash
cp src/environments/environment.ts src/environments/environment.local.ts
```

### Passo 2: Aggiungi le chiavi reali

Modifica `src/environments/environment.local.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://www.alphavantage.co/query',
  apiKey: 'YOUR_ALPHA_VANTAGE_KEY_HERE',  // <- Inserisci la tua chiave
  aiApiUrl: '/api/ai-analysis',
  aiApiKey: 'YOUR_OPENROUTER_KEY_HERE',    // <- Inserisci la tua chiave
  aiModel: 'deepseek/deepseek-chat-v3-0324:free',
  cosmosDb: {
    endpoint: 'YOUR_COSMOS_ENDPOINT',
    key: 'YOUR_COSMOS_KEY',                // <- Inserisci la tua chiave
    databaseId: 'StocksAppDB',
    containerId: 'Articles'
  }
};
```

### Passo 3: Aggiorna `tsconfig.json` (opzionale)

Se vuoi usare `environment.local.ts`:
```json
{
  "compileOnSave": false,
  "compilerOptions": {
    "paths": {
      "@env/*": ["src/environments/*"]
    }
  }
}
```

---

## 2. Configurazione Backend

### Passo 1: Crea `api/local.settings.json`

```bash
touch api/local.settings.json
```

### Passo 2: Popola con le tue credenziali

```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "",
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "COSMOS_ENDPOINT": "https://your-cosmos-db.documents.azure.com:443/",
    "COSMOS_KEY": "YOUR_COSMOS_PRIMARY_KEY",
    "COSMOS_DATABASE": "StocksAppDB",
    "COSMOS_CONTAINER": "Articles",
    "COSMOS_CONNECTION_STRING": "AccountEndpoint=https://your-cosmos-db.documents.azure.com:443/;AccountKey=YOUR_COSMOS_PRIMARY_KEY;",
    "ALPHA_VANTAGE_API_KEY": "YOUR_ALPHA_VANTAGE_KEY",
    "OPENROUTER_API_KEY": "YOUR_OPENROUTER_KEY"
  }
}
```

---

## 3. Dove Ottenere le Chiavi

### Alpha Vantage (Stock Data)
1. Vai a https://www.alphavantage.co/api/
2. Compila il form e riceverai la chiave via email
3. Free tier: 5 richieste/minuto, 500 richieste/giorno

### OpenRouter (AI Analysis)
1. Registrati su https://openrouter.ai/
2. Vai a https://openrouter.ai/keys
3. Copia la chiave API
4. Free tier disponibile

### Azure Cosmos DB
1. Accedi a https://portal.azure.com/
2. Naviga a Cosmos DB → Your Account → Keys
3. Copia:
   - **URI**: endpoint
   - **Primary Key**: AccountKey

---

## 4. Variabili d'Ambiente Alternative

Puoi usare un file `.env` anziché diretto in `local.settings.json`:

Crea `api/.env`:
```
COSMOS_ENDPOINT=https://your-cosmos-db.documents.azure.com:443/
COSMOS_KEY=YOUR_KEY
COSMOS_DATABASE=StocksAppDB
COSMOS_CONTAINER=Articles
COSMOS_CONNECTION_STRING=AccountEndpoint=...;AccountKey=...;
ALPHA_VANTAGE_API_KEY=YOUR_KEY
OPENROUTER_API_KEY=YOUR_KEY
```

Poi carica con:
```bash
cd api && npm install dotenv
```

E in `db-config.js`:
```javascript
require('dotenv').config();
const key = process.env.COSMOS_KEY;
```

---

## 5. Test Locale

```bash
# Terminal 1: Frontend
npm start

# Terminal 2: Backend (se usi Azure Functions)
cd api
func start

# Accedi a:
# Frontend: http://localhost:4200
# API: http://localhost:7071/api/...
```

---

## 6. Che Fare Prima di Fare Push

**Checklist:**
- [ ] Tutti i secrets sono sostituiti con placeholder (`KEY_DA_AGGIUNGERE`)
- [ ] `api/local.settings.json` NON è committato (controllato da `.gitignore`)
- [ ] `src/environments/environment.local.ts` NON è committato
- [ ] Nessuna chiave API visibile nel codice di produzione
- [ ] Le credenziali di test esposte online sono state invalidate/rigenerate

```bash
# Verifica che nessun secret sia nel commit
git diff --staged | grep -i "key\|secret\|token\|password"  # Non dovrebbe ritornare nulla
```

---

## 7. Deployment su Azure

Per production su Azure Static Web Apps:

1. Configura secrets in Azure Portal:
   - Static Web Apps → Settings → Configuration → Application Settings
   - Aggiungi tutte le variabili d'ambiente

2. Modifica workflow GitHub (`.github/workflows/...yml`):
   ```yaml
   env:
     COSMOS_KEY: ${{ secrets.COSMOS_KEY }}
     OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
     ALPHA_VANTAGE_API_KEY: ${{ secrets.ALPHA_VANTAGE_API_KEY }}
   ```

---

**Domande? Consulta il [README.md](README.md) principale o apri una Issue!**
