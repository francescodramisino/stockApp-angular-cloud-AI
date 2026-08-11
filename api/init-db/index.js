const { CosmosClient } = require("@azure/cosmos");

module.exports = async function (context, req) {
    try {
        // Inizializza il client Cosmos DB
        const client = new CosmosClient({
            endpoint: process.env.COSMOS_ENDPOINT,
            key: process.env.COSMOS_KEY
        });
        
        // Verifica se il database esiste, altrimenti crealo
        const { database } = await client.databases.createIfNotExists({
            id: process.env.COSMOS_DATABASE
        });
        context.log(`Database '${process.env.COSMOS_DATABASE}' verificato o creato`);
        
        // Verifica se il container esiste, altrimenti crealo
        const { container } = await database.containers.createIfNotExists({
            id: process.env.COSMOS_CONTAINER,
            partitionKey: {
                paths: ["/id"]
            }
        });
        context.log(`Container '${process.env.COSMOS_CONTAINER}' verificato o creato`);
        
        context.res = {
            status: 200,
            body: {
                status: "ok",
                message: `Database '${process.env.COSMOS_DATABASE}' e container '${process.env.COSMOS_CONTAINER}' verificati o creati con successo`
            },
            headers: {
                "Content-Type": "application/json"
            }
        };
    } catch (error) {
        context.log.error("Errore nell'inizializzazione del database:", error);
        context.res = {
            status: 500,
            body: {
                status: "error",
                message: "Impossibile inizializzare il database",
                details: error.message
            },
            headers: {
                "Content-Type": "application/json"
            }
        };
    }
};