// Configurazione del database Cosmos DB
const endpoint = process.env.COSMOS_ENDPOINT || "https://stocksapp-cosmos.documents.azure.com:443/";
const key = process.env.COSMOS_KEY || "KEY_DA_AGGIUNGERE";
const databaseId = process.env.COSMOS_DATABASE || "StocksAppDB";
const containerId = process.env.COSMOS_CONTAINER || "Articles";
const connectionString = process.env.COSMOS_CONNECTION_STRING || "AccountEndpoint=https://stocksapp-cosmos.documents.azure.com:443/;AccountKey=KEY_DA_AGGIUNGERE;";

console.log(`Configurazione DB: endpoint=${endpoint}, database=${databaseId}, container=${containerId}`);

module.exports = {
  endpoint,
  key,
  databaseId,
  containerId,
  connectionString,
  partitionKey: { paths: ["/id"] }
};