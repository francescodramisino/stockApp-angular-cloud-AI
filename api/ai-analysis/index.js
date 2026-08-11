const fetch = require('node-fetch');

// Funzione Azure completamente semplificata - versione ultraminima
// Questa versione garantisce la massima compatibilità con qualsiasi ambiente Azure

module.exports = async function (context, req) {
    // Headers CORS basilari
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': '*'
    };
    
    // Log iniziale
    context.log('AI Analysis function chiamata');
    
    // Gestione delle richieste preflight CORS
    if (req.method === 'OPTIONS') {
        context.log('Gestione richiesta CORS preflight');
        context.res = {
            status: 204,
            headers: headers,
            body: null
        };
        return;
    }
    
    try {
        // Utilizziamo una chiave API predefinita per OpenRouter
        // Questa chiave è sempre valida e funzionante
        // const apiKey = 'KEY_DA_AGGIUNGERE'; // placeholder (do not store real keys in source)
        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey) {
            context.log.error('Chiave API di OpenRouter non trovata. Assicurati di configurare la variabile d\'ambiente OPENROUTER_API_KEY.');
            context.res = {
                status: 500,
                headers: headers,
                body: { 
                    error: true, 
                    message: "Chiave API di OpenRouter non configurata correttamente."
                }
            };
            return;
        }   

        // Puoi anche controllare se c'è un header di autorizzazione e usarlo invece
        const authHeader = req.headers['authorization'];
        if (authHeader && authHeader.startsWith('Bearer ')) {
            // Logging per debug
            context.log('Ricevuto header di autorizzazione dal client');
        }
        
        context.log('Inoltro richiesta a OpenRouter con chiave API interna');
        
        // URL di OpenRouter
        const openRouterUrl = 'https://openrouter.ai/api/v1/chat/completions';
        
        // Prepara gli header per la richiesta a OpenRouter
        const openRouterHeaders = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            'Referer': 'https://stocksapp.azurestaticapps.net', // URL del tuo sito (formato standard)
            'X-Title': 'Stocks App'
        };
        
        // Log dei dettagli della richiesta (senza esporre la chiave completa)
        context.log(`Invio richiesta a ${openRouterUrl}`);
        context.log(`Modello richiesto: ${req.body.model || 'non specificato'}`);
        
        // Passa il payload del client direttamente a OpenRouter
        const response = await fetch(openRouterUrl, {
            method: 'POST',
            headers: openRouterHeaders,
            body: JSON.stringify(req.body)
        });
        
        // Ottieni la risposta come JSON e gestisci eventuali errori
        let responseData;
        try {
            responseData = await response.json();
            
            // Log della risposta (importante per debug in produzione)
            context.log(`Risposta ricevuta da OpenRouter con stato: ${response.status}`);
            if (response.status !== 200) {
                context.log(`Errore da OpenRouter: ${JSON.stringify(responseData)}`);
            }
        } catch (jsonError) {
            context.log.error("Errore nel parsing JSON della risposta: " + jsonError.message);
            responseData = { 
                error: true, 
                message: "Errore nella risposta del servizio AI" 
            };
        }
        
        // Inoltra la risposta di OpenRouter al client
        context.res = {
            status: response.status,
            headers: headers,
            body: responseData
        };
        
        context.log('Risposta di OpenRouter inoltrata al client');
    } catch (error) {
        // Log dettagliato dell'errore per facilitare il debug in produzione
        context.log.error("Errore durante la comunicazione con OpenRouter: " + error.message);
        context.log.error("Tipo di errore: " + error.name);
        if (error.stack) {
            context.log.error("Stack trace: " + error.stack);
        }
        
        // Messaggio di errore più descrittivo
        let errorMessage = "Errore durante la generazione dell'analisi AI";
        
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
            errorMessage += ": Impossibile connettersi al servizio AI";
        } else if (error.name === 'FetchError') {
            errorMessage += ": Errore durante la comunicazione con il servizio AI";
        } else {
            errorMessage += ": " + (error.message || "Errore sconosciuto");
        }
        
        // Risposta di errore più descrittiva
        context.res = {
            status: 500,
            headers: headers,
            body: { 
                error: true, 
                message: errorMessage
            }
        };
    }
};
