const fetch = require('node-fetch');

module.exports = async function (context, req) {
    context.log('Stock Data Proxy function processed a request.');

    try {
        // Ottieni i parametri dalla query
        const symbol = req.query.symbol;
        const function_name = req.query.function || 'GLOBAL_QUOTE';
        
        // Verifica che il simbolo sia fornito
        if (!symbol) {
            context.res = {
                status: 400,
                body: { error: "Il parametro 'symbol' è obbligatorio" }
            };
            return;
        }

        // Costruisci l'URL per Alpha Vantage
        const apiKey = process.env.ALPHA_VANTAGE_API_KEY || 'KEY_DA_AGGIUNGERE';
        const url = `https://www.alphavantage.co/query?function=${function_name}&symbol=${symbol}&apikey=${apiKey}`;
        
        context.log(`Fetching data from: ${url}`);
        
        // Effettua la richiesta a Alpha Vantage
        const response = await fetch(url);
        const data = await response.json();
        
        // Restituisci i dati al client
        context.res = {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            body: data
        };
    } catch (error) {
        context.log.error('Error fetching stock data:', error);
        
        // Restituisci un errore al client
        context.res = {
            status: 500,
            body: { 
                error: "Si è verificato un errore durante il recupero dei dati azionari",
                details: error.message
            }
        };
    }
};