const { CosmosClient } = require("@azure/cosmos");

module.exports = async function (context, req) {
    try {
        // Inizializza il client Cosmos DB
        const client = new CosmosClient({
            endpoint: process.env.COSMOS_ENDPOINT,
            key: process.env.COSMOS_KEY
        });
        
        const database = client.database(process.env.COSMOS_DATABASE);
        const container = database.container(process.env.COSMOS_CONTAINER);
        
        // Esegui query per ottenere tutti gli articoli
        const { resources } = await container.items.readAll().fetchAll();
        
        context.res = {
            status: 200,
            body: resources,
            headers: {
                "Content-Type": "application/json"
            }
        };
    } catch (error) {
        context.log.error("Errore nel recupero degli articoli:", error);
        context.res = {
            status: 500,
            body: { error: "Impossibile recuperare gli articoli", details: error.message },
            headers: {
                "Content-Type": "application/json"
            }
        };
    }
};