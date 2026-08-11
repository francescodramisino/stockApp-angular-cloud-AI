const { CosmosClient } = require("@azure/cosmos");

module.exports = async function (context, req) {
    try {
        // Ottieni l'ID dell'articolo dalla route
        const id = context.bindingData.id;
        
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
        
        // Verifica se l'articolo esiste
        try {
            await container.item(id, id).read();
        } catch (error) {
            if (error.code === 404) {
                context.res = {
                    status: 404,
                    body: { error: "Articolo non trovato" }
                };
                return;
            }
            throw error;
        }
        
        // Aggiorna l'articolo
        const updatedArticle = {
            id: id,
            title: req.body.title,
            description: req.body.description,
            updatedAt: new Date().toISOString()
        };
        
        const { resource: result } = await container.item(id, id).replace(updatedArticle);
        
        context.res = {
            status: 200,
            body: result,
            headers: {
                "Content-Type": "application/json"
            }
        };
    } catch (error) {
        context.log.error("Errore nell'aggiornamento dell'articolo:", error);
        context.res = {
            status: 500,
            body: { error: "Impossibile aggiornare l'articolo", details: error.message }
        };
    }
};