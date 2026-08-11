const { CosmosClient } = require("@azure/cosmos");

module.exports = async function (context, req) {
    try {
        if (!req.body || !Array.isArray(req.body)) {
            context.res = {
                status: 400,
                body: { error: "Il corpo della richiesta deve essere un array di articoli" }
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
        
        const articles = req.body;
        const results = [];
        
        // Migra ogni articolo
        for (const article of articles) {
            if (!article.id) {
                article.id = new Date().getTime().toString() + Math.random().toString(36).substring(2, 15);
            }
            
            if (!article.createdAt) {
                article.createdAt = new Date().toISOString();
            }
            
            const { resource } = await container.items.create(article);
            results.push(resource);
        }
        
        context.res = {
            status: 200,
            body: {
                message: `Migrati con successo ${results.length} articoli`,
                articles: results
            },
            headers: {
                "Content-Type": "application/json"
            }
        };
    } catch (error) {
        context.log.error("Errore nella migrazione dei dati:", error);
        context.res = {
            status: 500,
            body: { error: "Impossibile migrare i dati", details: error.message },
            headers: {
                "Content-Type": "application/json"
            }
        };
    }
};