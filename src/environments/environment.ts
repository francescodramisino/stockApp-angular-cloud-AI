export const environment = {
  production: false,
  apiUrl: 'https://www.alphavantage.co/query',
  apiKey: 'KEY_DA_AGGIUNGERE', // Chiave API di Alpha Vantage (placeholder)
  aiApiUrl: '/api/ai-analysis', // OpenRouter API tramite Azure Function
  aiApiKey: 'KEY_DA_AGGIUNGERE', // Chiave API di OpenRouter (placeholder)
  aiModel: 'deepseek/deepseek-chat-v3-0324:free', // Modello gratuito compatibile con OpenRouter

  // Configurazioni per Azure
  articlesApiUrl: '/api/articles', // URL relativo per le API degli articoli
  useLocalStorage: false, // Usa CosmosDB come storage principale
  localStorageKey: 'stocksapp_articles', // Chiave per localStorage (usato solo come fallback)
  syncInterval: 60000, // Intervallo di sincronizzazione in ms (1 minuto)
  
  // Configurazioni per Cosmos DB
  cosmosDb: {
    endpoint: 'https://stocksapp-cosmos.documents.azure.com:443/',
    key: 'KEY_DA_AGGIUNGERE',
    databaseId: 'StocksAppDB', // Nome del database esistente
    containerId: 'Articles' // Nome del container esistente
  }
};