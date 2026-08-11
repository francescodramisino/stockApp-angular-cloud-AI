const { CosmosClient } = require("@azure/cosmos");
const config = require("./db-config");

async function initialize() {
  console.log(`Inizializzazione della connessione a Cosmos DB con endpoint: ${config.endpoint}`);
  console.log(`Database target: ${config.databaseId}, Container target: ${config.containerId}`);
  
  try {
    // Crea il client Cosmos DB con la stringa di connessione
    let client;
    try {
      // Prima prova con la stringa di connessione
      client = new CosmosClient(config.connectionString);
      console.log("Client Cosmos DB creato con stringa di connessione");
    } catch (connStringError) {
      console.error(`Errore nella creazione del client con stringa di connessione: ${connStringError.message}`);
      console.log("Tentativo di creazione del client con endpoint e chiave...");
      
      // Se fallisce, prova con endpoint e chiave
      client = new CosmosClient({
        endpoint: config.endpoint,
        key: config.key,
        connectionPolicy: {
          enableEndpointDiscovery: false
        },
        consistencyLevel: "Session"
      });
    }
    
    console.log("Client Cosmos DB creato con successo");

    // Verifica la connessione al servizio
    try {
      await client.getDatabaseAccount();
      console.log("Connessione al servizio Cosmos DB verificata con successo");
    } catch (connError) {
      console.error(`Errore nella connessione al servizio Cosmos DB: ${connError.message}`);
      throw new Error(`Impossibile connettersi al servizio Cosmos DB: ${connError.message}`);
    }

    // Crea il database se non esiste
    try {
      const { database } = await client.databases.createIfNotExists({
        id: config.databaseId
      });
      console.log(`Database ${config.databaseId} verificato o creato con successo`);
      
      // Crea il container se non esiste
      try {
        const { container } = await database.containers.createIfNotExists({
          id: config.containerId,
          partitionKey: config.partitionKey
        });
        console.log(`Container ${config.containerId} verificato o creato con successo`);
        
        return { client, database, container };
      } catch (containerError) {
        console.error(`Errore nella creazione/verifica del container: ${containerError.message}`);
        throw new Error(`Impossibile creare/verificare il container: ${containerError.message}`);
      }
    } catch (dbError) {
      console.error(`Errore nella creazione/verifica del database: ${dbError.message}`);
      throw new Error(`Impossibile creare/verificare il database: ${dbError.message}`);
    }
  } catch (error) {
    console.error(`Errore generale durante l'inizializzazione del database: ${error.message}`);
    console.error(error.stack);
    throw error;
  }
}

module.exports = { initialize };