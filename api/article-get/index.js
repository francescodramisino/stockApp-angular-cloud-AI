const { CosmosClient } = require("@azure/cosmos");

module.exports = async function (context, req) {
    try {
        // Ottieni l'ID dell'articolo dalla route
        const id = context.bindingData.id;
        
        if (!id) {
            context.res = {
                status: 400,
                body: { error: "ID articolo non specificato" }
            };
            return;
        }

        // Inizializza il client Cosmos DB
        const client = new CosmosClient({
            endpoint: process.env.COSMOS_ENDPOINT,
            key: process.env.COSMOS_KEY
        });
        
        const database = client.database(process.env.COSMOS_DATABASE);
        const container = database.container(process.env.COSMOS_CONTAINER);
        
        // Recupera l'articolo
        const { resource: article } = await container.item(id, id).read();
        
        context.res = {
            status: 200,
            body: article,
            headers: {
                "Content-Type": "application/json"
            }
        };
    } catch (error) {
        context.log.error("Errore nel recupero dell'articolo:", error);
        
        // Se l'articolo non esiste, restituisci 404
        if (error.code === 404) {
            context.res = {
                status: 404,
                body: { error: "Articolo non trovato" }
            };
            return;
        }
        
        context.res = {
            status: 500,
            body: { error: "Impossibile recuperare l'articolo", details: error.message }
        };
    }
};