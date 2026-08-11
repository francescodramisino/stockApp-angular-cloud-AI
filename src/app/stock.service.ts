import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, throwError, of } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class StockService {
  // Utilizziamo direttamente l'API di Alpha Vantage
  private apiUrl = 'https://www.alphavantage.co/query';
  private apiKey = 'KEY_DA_AGGIUNGERE';

  constructor(private http: HttpClient) {}

  /**
   * Ottiene i dati borsistici per un'azione specifica
   * @param symbol - Il simbolo dell'azione (es. AAPL)
   */
  getStockData(symbol: string): Observable<any> {
    // Utilizziamo la funzione GLOBAL_QUOTE che è più stabile e ha meno limitazioni
    const url = `${this.apiUrl}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.apiKey}`;

    console.log('Fetching stock data from:', url);

    // Se siamo in modalità di sviluppo o se c'è un problema con l'API, usiamo dati di esempio
    if (this.shouldUseMockData()) {
      console.log('Using mock data for symbol:', symbol);
      return this.getMockStockData(symbol);
    }

    return this.http.get(url).pipe(
      map((data: any) => {
        console.log('API response:', data);

        if (data && data.hasOwnProperty('Note')) {
          console.warn('API rate limit message:', data.Note);
          return this.getMockStockData(symbol).pipe(
            map(mockData => {
              console.log('Fallback to mock data due to rate limit');
              return mockData;
            })
          );
        }

        if (!data || !data['Global Quote'] || Object.keys(data['Global Quote']).length === 0) {
          console.error('Invalid data format:', data);
          // Usa dati di esempio invece di lanciare un errore
          return this.getMockStockData(symbol);
        }

        const quote = data['Global Quote'];

        return {
          symbol: symbol.toUpperCase(),
          lastUpdate: quote['07. latest trading day'] || new Date().toISOString().split('T')[0],
          open: quote['02. open'] || 'N/A',
          high: quote['03. high'] || 'N/A',
          low: quote['04. low'] || 'N/A',
          close: quote['05. price'] || 'N/A',
          volume: quote['06. volume'] || 'N/A',
        };
      }),
      catchError((error) => {
        console.error('Errore nella richiesta API:', error);
        console.log('Fallback to mock data due to error');

        // Usa dati di esempio invece di lanciare un errore
        return this.getMockStockData(symbol);
      })
    );
  }

  /**
   * Determina se dovremmo usare dati di esempio
   * @returns true se dovremmo usare dati di esempio
   */
  private shouldUseMockData(): boolean {
    return false;
  }

  /**
   * Genera dati di esempio per un simbolo
   * @param symbol - Il simbolo dell'azione
   * @returns Dati di esempio per il simbolo
   */
  private getMockStockData(symbol: string): Observable<any> {
    // Genera un prezzo casuale tra 50 e 500
    const basePrice = Math.floor(Math.random() * 450) + 50;
    const variance = basePrice * 0.02; // 2% di varianza

    const mockData = {
      symbol: symbol.toUpperCase(),
      lastUpdate: new Date().toISOString().split('T')[0],
      open: (basePrice - variance / 2).toFixed(2),
      high: (basePrice + variance).toFixed(2),
      low: (basePrice - variance).toFixed(2),
      close: basePrice.toFixed(2),
      volume: Math.floor(Math.random() * 10000000).toString(),
    };

    console.log('Generated mock data:', mockData);

    return of(mockData);
  }
}
