import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class MockAiAnalysisService {
  
  constructor() {}
  
  /**
   * Genera un'analisi finanziaria simulata
   * @param stockData - I dati del titolo azionario
   * @returns Un'analisi testuale generata localmente
   */
  generateStockAnalysis(stockData: any): Observable<string> {
    // Simuliamo un ritardo di 2 secondi come in una vera chiamata API
    return of(this.createMockAnalysis(stockData)).pipe(
      delay(2000)
    );
  }
  
  /**
   * Crea un'analisi simulata basata sui dati del titolo
   */
  private createMockAnalysis(stockData: any): string {
    const symbol = stockData.symbol;
    const open = parseFloat(stockData.open);
    const close = parseFloat(stockData.close);
    const high = parseFloat(stockData.high);
    const low = parseFloat(stockData.low);
    const volume = parseInt(stockData.volume);
    
    const changePercent = ((close - open) / open * 100).toFixed(2);
    const volatility = ((high - low) / low * 100).toFixed(2);
    
    const trend = close > open ? 'positivo' : close < open ? 'negativo' : 'neutrale';
    const trendDescription = {
      'positivo': 'in crescita',
      'negativo': 'in calo',
      'neutrale': 'stabile'
    }[trend];
    
    return `# Analisi del titolo ${symbol}: Tendenze e Prospettive

## Panoramica dell'andamento intraday

Il titolo ${symbol} ha mostrato un andamento ${trendDescription} nella sessione di trading analizzata. Partendo da un prezzo di apertura di $${open}, l'azione ha chiuso a $${close}, registrando una variazione del ${changePercent}%.

## Analisi della volatilità

La volatilità intraday, misurata come differenza percentuale tra il massimo ($${high}) e il minimo ($${low}), si è attestata al ${volatility}%. ${parseFloat(volatility) > 2 ? 'Questo livello di volatilità è relativamente elevato e suggerisce un certo nervosismo degli investitori.' : 'Questa volatilità contenuta suggerisce un mercato relativamente calmo per questo titolo.'}

## Volume di scambio

Il volume di scambio di ${volume.toLocaleString()} azioni ${volume > 1000000 ? 'è significativo e indica un forte interesse da parte degli investitori' : 'è nella media, suggerendo un interesse moderato da parte del mercato'}. ${volume > 1000000 && trend === 'positivo' ? 'L\'alto volume associato all\'aumento di prezzo rafforza la tendenza rialzista.' : volume > 1000000 && trend === 'negativo' ? 'L\'alto volume associato al calo di prezzo potrebbe indicare una pressione di vendita sostenuta.' : ''}

## Possibili fattori di influenza

${trend === 'positivo' ?
  `Il movimento al rialzo potrebbe essere attribuito a vari fattori, tra cui:
- Possibili notizie positive sull'azienda o sul settore
- Risultati finanziari superiori alle aspettative
- Miglioramento del sentiment generale del mercato`
  :
  trend === 'negativo' ?
  `Il movimento al ribasso potrebbe essere attribuito a vari fattori, tra cui:
- Possibili notizie negative sull'azienda o sul settore
- Risultati finanziari inferiori alle aspettative
- Deterioramento del sentiment generale del mercato`
  :
  `La stabilità del prezzo potrebbe indicare:
- Assenza di notizie significative
- Equilibrio tra acquirenti e venditori
- Periodo di consolidamento dopo movimenti precedenti`
}

## Prospettive a breve termine

Basandoci esclusivamente sui dati intraday forniti, ${
  trend === 'positivo' ?
    'il titolo mostra segni di forza. Gli investitori potrebbero monitorare se questa tendenza positiva continuerà nelle prossime sessioni.'
    :
    trend === 'negativo' ?
    'il titolo mostra segni di debolezza. Gli investitori dovrebbero prestare attenzione a eventuali ulteriori segnali di pressione di vendita.'
    :
    'il titolo mostra stabilità. Gli investitori potrebbero attendere segnali più chiari prima di prendere decisioni significative.'
}

È importante sottolineare che questa analisi si basa esclusivamente sui dati di una singola sessione di trading e dovrebbe essere integrata con un'analisi fondamentale e tecnica più approfondita prima di prendere decisioni di investimento.`;
  }
}