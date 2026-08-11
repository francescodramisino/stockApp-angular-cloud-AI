# API per StocksApp

Questa API fornisce funzionalità per la gestione degli articoli nell'applicazione StocksApp.

## Configurazione del database

L'API utilizza Azure Cosmos DB per la persistenza dei dati. La configurazione del database è definita nei seguenti file:

- `db-config.js`: Contiene le informazioni di connessione al database
- `db-schema.json`: Definisce lo schema degli articoli
- `database.json`: Definisce la struttura del database e degli indici
- `db-init.js`: Inizializza il database e il container se non esistono

## Variabili di ambiente

Le seguenti variabili di ambiente sono necessarie per il funzionamento dell'API:

- `COSMOS_ENDPOINT`: Endpoint del database Cosmos DB
- `COSMOS_KEY`: Chiave di accesso al database Cosmos DB
- `COSMOS_DATABASE`: Nome del database (default: "stocksappdb")
- `COSMOS_CONTAINER`: Nome del container (default: "Articles")

## Endpoint API

- `GET /api/articles`: Recupera tutti gli articoli
- `GET /api/articles/{id}`: Recupera un articolo specifico
- `POST /api/articles`: Crea un nuovo articolo
- `PUT /api/articles/{id}`: Aggiorna un articolo esistente
- `DELETE /api/articles/{id}`: Elimina un articolo
- `GET /api/articles/health`: Verifica lo stato di connessione al database

## Sviluppo locale

Per eseguire l'API localmente:

```bash
npm install
func start
```

## Deployment su Azure

L'API viene deployata automaticamente su Azure Static Web Apps tramite GitHub Actions quando viene effettuato un push sul branch main.