import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, throwError, timeout } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AiAnalysisService {
  // URL per l'Azure Function
  private apiUrl = environment.aiApiUrl;
  private apiKey = environment.aiApiKey;
  private aiModel = environment.aiModel;

  constructor(private http: HttpClient) {}

  /**
   * Genera un'analisi finanziaria basata su AI dei dati di borsa forniti
   * @param stockData - I dati del titolo azionario da analizzare
   * @returns Un'analisi testuale generata dall'AI
   */
  generateStockAnalysis(stockData: any): Observable<any> {
    // Prepara i dati per l'API di OpenRouter
    const prompt = this.createAnalysisPrompt(stockData);

    // Configurazione degli header con autenticazione per OpenRouter
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`,
    });

    // Payload formattato per OpenRouter API (compatibile con OpenAI)
    const payload = {
      model: this.aiModel,
      messages: [
        {
          role: "system",
          content: "Sei un analista finanziario che crea articoli sintetici basati su dati di borsa. Fornisci analisi concise ma complete, concentrandoti sui punti essenziali. La tua analisi deve avere un titolo e 2-3 brevi paragrafi. Usa il formato Markdown semplice con titoli, ma limita i sottotitoli. Sintetizza i concetti chiave e concludi sempre con un breve riassunto di una frase e un disclaimer minimo."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.3,     // Ridotto per aumentare la coerenza e brevità
      max_tokens: 750,      // Mantenuto per evitare tempi di generazione troppo lunghi
      top_p: 0.8,           // Ridotto per risposta più prevedibile
      frequency_penalty: 0.8, // Aumentato per evitare ripetizioni
      presence_penalty: 0.6,  // Aumentato per favorire sintesi
      stream: false 
    };

    console.log('Invio richiesta AI tramite Azure Function:', {
      url: this.apiUrl,
      model: this.aiModel,
      messageLength: prompt.length
    });

    // Effettua la richiesta HTTP alla Azure Function con timeout aumentato a 110 secondi
    return this.http.post(this.apiUrl, payload, { headers }).pipe(
      // Impostiamo un timeout lato RxJS leggermente inferiore a quello del componente
      timeout(110000), // 110 secondi (poco meno di 2 minuti)
      map((response: any) => {
        console.log('Risposta ricevuta da API AI:', response);

        // Estrai il testo dalla risposta
        if (response && response.choices && response.choices.length > 0) {
          return response.choices[0].message.content;
        }
        throw new Error('Formato di risposta non valido');
      }),
      catchError(error => {
        console.error('Errore nella richiesta API AI:', error);
        
        // Log dettagliato dell'errore per il debug
        if (error.error) {
          console.log('Corpo dell\'errore:', error.error);
        }
        
        // Messaggio di errore migliorato e più specifico
        let errorMessage = 'Impossibile generare l\'analisi. ';
        
        // Controllo per errori specifici
        if (error.name === 'TimeoutError') {
          errorMessage += 'Timeout della richiesta. Il servizio AI sta impiegando troppo tempo a rispondere. Prova più tardi quando il carico sul servizio potrebbe essere inferiore.';
        } else if (error.status === 401 || error.status === 403) {
          errorMessage += 'Errore di autenticazione. Verifica che la chiave API sia valida.';
        } else if (error.status === 429) {
          errorMessage += 'Troppe richieste. Hai raggiunto il limite di richieste. Prova più tardi.';
        } else if (error.status === 0) {
          errorMessage += 'Errore di connessione. Verifica la tua connessione internet.';
        } else {
          // Estrai dettagli più specifici dall'errore
          let errorDetails = '';
          
          try {
            if (error.error && error.error.error) {
              errorDetails = error.error.error.message || error.error.error;
            } else if (error.error && typeof error.error === 'string') {
              try {
                const errorObj = JSON.parse(error.error);
                errorDetails = errorObj.error || errorObj.message || error.error;
              } catch (e) {
                errorDetails = error.error;
              }
            } else if (error.message) {
              errorDetails = error.message;
            }
          } catch (e) {
            console.error('Errore nell\'elaborazione del messaggio di errore:', e);
          }
          
          errorMessage += errorDetails || 'Errore del server. Riprova più tardi.';
        }
        
        console.log('Messaggio errore finale:', errorMessage);
        return throwError(() => new Error(errorMessage));
      })
    );
  }

  /**
   * Crea un prompt strutturato per l'AI basato sui dati del titolo
   * @param stockData - I dati del titolo azionario
   * @returns Un prompt formattato per l'AI
   */
  private createAnalysisPrompt(stockData: any): string {
    const today = new Date().toLocaleDateString('it-IT', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    
    const priceChange = parseFloat(stockData.close) - parseFloat(stockData.open);
    const priceChangePercent = (priceChange / parseFloat(stockData.open) * 100).toFixed(2);
    const volatility = ((parseFloat(stockData.high) - parseFloat(stockData.low)) / parseFloat(stockData.low) * 100).toFixed(2);
    
    return `Analizza brevemente i seguenti dati finanziari per il titolo ${stockData.symbol}:
    
Prezzo di apertura: $${stockData.open}
Prezzo massimo: $${stockData.high}
Prezzo minimo: $${stockData.low}
Prezzo di chiusura: $${stockData.close}
Volume di scambio: ${stockData.volume}
Variazione: $${priceChange > 0 ? '+' + priceChange.toFixed(2) : priceChange.toFixed(2)} (${priceChangePercent}%)
Volatilità: ${volatility}%

Genera un articolo finanziario BREVE E CONCISO (massimo 400-500 parole) che:
1. Abbia un titolo semplice ma informativo
2. Descriva brevemente l'andamento del titolo ${stockData.symbol}
3. Menzioni la variazione di prezzo e la volatilità
4. Offra una breve prospettiva sul titolo
5. Termini con un disclaimer minimale di una riga

REQUISITI DI FORMATTAZIONE:
- Usa il formato Markdown semplice con # per il titolo principale e ## per al massimo 2-3 sottotitoli
- Usa il grassetto solo per i dati più importanti
- Mantieni ogni sezione MOLTO BREVE
- ASSICURATI DI COMPLETARE L'ARTICOLO, anche sacrificando dettagli

IMPORTANTE: Mantieni l'articolo estremamente sintetico ma COMPLETO. È fondamentale che tutte le sezioni siano presenti ma brevi e che l'articolo sia concluso correttamente con un riassunto di una frase e un breve disclaimer.`;
  }
}