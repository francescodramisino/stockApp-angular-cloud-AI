const { CosmosClient } = require("@azure/cosmos");

module.exports = async function (context, req) {
    try {
        // Verifica che il corpo della richiesta contenga i dati necessari
        if (!req.body || !req.body.title || !req.body.description) {
            context.res = {
                status: 400,
                body: { error: "Titolo e descrizione sono obbligatori" }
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
        
        // Crea un nuovo articolo
        const newArticle = {
            id: new Date().getTime().toString(), // Genera un ID univoco basato sul timestamp
            title: req.body.title,
            description: req.body.description,
            createdAt: new Date().toISOString()
        };
        
        // Salva l'articolo nel database
        const { resource: createdItem } = await container.items.create(newArticle);
        
        context.res = {
            status: 201,
            body: createdItem,
            headers: {
                "Content-Type": "application/json"
            }
        };
    } catch (error) {
        context.log.error("Errore nella creazione dell'articolo:", error);
        context.res = {
            status: 500,
            body: { error: "Impossibile creare l'articolo", details: error.message },
            headers: {
                "Content-Type": "application/json"
            }
        };
    }
};