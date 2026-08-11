import { Component, OnInit, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { DescriptionService } from '../description.service';
import { RouterModule } from '@angular/router';
import { StockService } from '../stock.service';
import { StockChartComponent } from '../stock-chart/stock-chart.component';

// Dichiarazione per Chart.js
declare var Chart: any;

interface Article {
  title: string;
  content: string;
  expanded: boolean;
  stockSymbol?: string | null;
  stockData?: any;
  chartInstance?: any;
}

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [CommonModule, RouterModule, CurrencyPipe, DecimalPipe, StockChartComponent],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss'],
})
export class ContentComponent implements OnInit, AfterViewChecked {
  publishedArticles: Article[] = [];

  constructor(
    private descriptionService: DescriptionService,
    private stockService: StockService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    // Carica gli articoli da localStorage
    const savedArticles = localStorage.getItem('descriptions');
    if (savedArticles) {
      const articles = JSON.parse(savedArticles);
      this.publishedArticles = articles
        .map((article: any) => ({
          ...article,
          content: article.description || article.content,
          expanded: false,
          stockSymbol: this.extractStockSymbol(article.title || '')
        }))
        .reverse();
    }

    // Sottoscrizione per ricevere gli aggiornamenti in tempo reale
    this.descriptionService.descriptions$.subscribe((descriptions) => {
      this.publishedArticles = descriptions
        .map((desc) => ({
          title: desc.title,
          content: desc.description,
          expanded: false,
          stockSymbol: this.extractStockSymbol(desc.title || '')
        }))
        .reverse();

      console.log('📢 Articoli aggiornati in ContentComponent:', this.publishedArticles);
      this.cdr.detectChanges(); // Forza il refresh della UI
    });
    
    // Chart.js è già caricato nell'HTML principale
    console.log('Chart.js disponibile:', typeof window !== 'undefined' && 'Chart' in window);
  }

  ngAfterViewChecked() {
    // Non è più necessario renderizzare i grafici qui
    // Il componente StockChartComponent se ne occupa
  }

  /**
   * Carica uno script esterno
   * @param url URL dello script da caricare
   */
  loadScript(url: string): void {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    document.body.appendChild(script);
  }

  /**
   * Espande o contrae un articolo
   * @param index L'indice dell'articolo da espandere/contrarre
   */
  toggleArticle(index: number): void {
    this.publishedArticles[index].expanded = !this.publishedArticles[index].expanded;

    // Se l'articolo è stato espanso, carica i dati dell'azione
    if (this.publishedArticles[index].expanded) {
      const stockSymbol = this.publishedArticles[index].stockSymbol;
      if (stockSymbol) {
        this.loadStockData(index, stockSymbol);
      }
    }
  }

  /**
   * Estrae il simbolo dell'azione dal titolo dell'articolo
   * @param title Titolo dell'articolo
   * @returns Simbolo dell'azione o null se non trovato
   */
  extractStockSymbol(title: string): string | null {
    // Cerca un pattern come "AAPL", "MSFT", "GOOGL" nel titolo
    const symbolMatch = title.match(/\b([A-Z]{1,5})\b/);
    if (symbolMatch && symbolMatch[1]) {
      return symbolMatch[1];
    }

    // Se non trova un simbolo, restituisce null
    return null;
  }

  /**
   * Carica i dati dell'azione per un articolo specifico
   * @param index Indice dell'articolo
   * @param symbol Simbolo dell'azione
   */
  loadStockData(index: number, symbol: string): void {
    this.stockService.getStockData(symbol).subscribe(
      (data) => {
        this.publishedArticles[index].stockData = data;
        this.cdr.detectChanges();
        console.log('Dati dell\'azione caricati per l\'articolo', index, data);
      },
      (error) => {
        console.error('Errore nel caricamento dei dati dell\'azione:', error);
      }
    );
  }

  /**
   * Ottiene un estratto del contenuto dell'articolo
   * @param content Il contenuto completo dell'articolo
   * @returns Un estratto di lunghezza limitata
   */
  getExcerpt(content: string): string {
    const maxLength = 150;
    if (content.length <= maxLength) {
      return content;
    }
    return content.substring(0, maxLength) + '...';
  }

  /**
   * Ottiene la data corrente formattata
   * @returns La data corrente in formato leggibile
   */
  getCurrentDate(): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return new Date().toLocaleDateString('it-IT', options);
  }
}
