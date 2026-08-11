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
        
        // Esegui una query semplice per verificare la connessione
        await container.items.query("SELECT TOP 1 * FROM c").fetchAll();
        
        context.res = {
            status: 200,
            body: { status: "ok", message: "Connessione al database stabilita con successo" },
            headers: {
                "Content-Type": "application/json"
            }
        };
    } catch (error) {
        context.log.error("Errore nella verifica della connessione al database:", error);
        context.res = {
            status: 500,
            body: { status: "error", message: "Impossibile connettersi al database", details: error.message },
            headers: {
                "Content-Type": "application/json"
            }
        };
    }
};