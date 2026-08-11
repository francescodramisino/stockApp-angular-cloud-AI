import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DescriptionService } from '../description.service';
import { StockService } from '../stock.service';
import { AuthService } from '../auth.service';
import { AiStockAnalysisComponent } from '../ai-stock-analysis/ai-stock-analysis.component';
import { MockAiAnalysisService } from '../mock-ai-analysis.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    CurrencyPipe,
    DecimalPipe,
    AiStockAnalysisComponent
  ],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss'],
})
export class AdminComponent implements OnInit {
  customTitle: string = '';
  customText: string = '';
  errorMessage: string = '';
  stockSymbol: string = '';
  stockData: any = null;
  articles: { title: string; description: string }[] = [];
  editingIndex: number | null = null;

  // Nuova proprietà per tenere traccia dello stato dell'operazione di pulizia
  isCleaningUp: boolean = false;
  cleanupMessage: string = '';

  // Nuove proprietà per gestire lo stato della sincronizzazione
  syncStatus: any = null;
  isSyncStatusLoading: boolean = false;

  constructor(
    private authService: AuthService,
    private descriptionService: DescriptionService,
    private stockService: StockService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.descriptionService.descriptions$.subscribe((articles) => {
      this.articles = articles;
    });

    // Verifica lo stato della sincronizzazione all'avvio
    this.checkSyncStatus();
  }

  logout() {
    this.authService.logout();
  }
  
  /**
   * Pulisce il localStorage e ricarica gli articoli dal database
   */
  clearLocalStorage() {
    if (confirm('Questa operazione rimuoverà tutti gli articoli dalla cache locale. Vuoi continuare?')) {
      // Rimuovi gli articoli dal localStorage
      localStorage.removeItem(this.descriptionService.getStorageKey());
      
      // Mostra un messaggio di conferma
      alert('Cache locale pulita con successo. Gli articoli verranno ora caricati solo dal database.');
      
      // Ricarica gli articoli dal database
      this.descriptionService.loadArticlesFromDatabaseOnly();
    }
  }

  publishCustomText() {
    if (!this.customTitle.trim() || !this.customText.trim()) {
      this.errorMessage = 'Please enter both a title and content for your article.';
      return;
    }

    if (this.editingIndex !== null) {
      this.descriptionService.updateDescription(this.editingIndex, this.customTitle, this.customText);
      this.editingIndex = null;
    } else {
      this.descriptionService.addDescription(this.customTitle, this.customText);
    }

    // Reset form after successful submission
    this.customTitle = '';
    this.customText = '';
    this.errorMessage = '';
  }

  editArticle(index: number) {
    // Scroll to the form section for better UX
    const formSection = document.querySelector('.form-section');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
    }

    this.customTitle = this.articles[index].title;
    this.customText = this.articles[index].description;
    this.editingIndex = index;
  }

  deleteArticle(index: number) {
    if (confirm('Are you sure you want to delete this article?')) {
      this.descriptionService.deleteDescription(index);

      // If we're currently editing this article, reset the form
      if (this.editingIndex === index) {
        this.customTitle = '';
        this.customText = '';
        this.editingIndex = null;
      }
    }
  }

  getStockData() {
    if (!this.stockSymbol.trim()) {
      this.errorMessage = 'Please enter a stock symbol to fetch data.';
      return;
    }

    this.stockService.getStockData(this.stockSymbol).subscribe(
      (data) => {
        this.stockData = data;
        this.errorMessage = '';

        // Format the data for better display
        if (this.stockData && !this.stockData.lastUpdate) {
          this.stockData.lastUpdate = new Date();
        }
      },
      (error) => {
        console.error('Error fetching stock data:', error);
        this.errorMessage = 'Could not fetch data for the symbol. Please check the symbol and try again.';
        this.stockData = null;
      }
    );
  }

  /**
   * Gestisce l'evento di pubblicazione di un articolo generato dall'AI
   * @param articleData - I dati dell'articolo generato dall'AI
   */
  handlePublishAiArticle(articleData: {title: string, content: string}) {
    // Imposta i dati dell'articolo nei campi del form
    this.customTitle = articleData.title;
    this.customText = articleData.content;

    // Scorri alla sezione del form per permettere all'utente di rivedere l'articolo
    const formSection = document.querySelector('.form-section');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
    }
  }
  
  /**
   * Rimuove gli articoli duplicati dal database
   */
  cleanupDatabase() {
    if (!confirm('Questa operazione rimuoverà tutti gli articoli duplicati dal database. Vuoi continuare?')) {
      return;
    }
    
    this.isCleaningUp = true;
    this.cleanupMessage = 'Ricerca e rimozione dei duplicati in corso...';
    
    this.descriptionService.removeDuplicatesFromDatabase().subscribe(
      result => {
        this.cleanupMessage = result.message;
        this.isCleaningUp = false;
        
        if (result.success) {
          // Ricarica gli articoli dal database dopo la pulizia
          setTimeout(() => {
            this.descriptionService.loadArticlesFromDatabaseOnly();
          }, 1000);
        }
      },
      error => {
        this.cleanupMessage = `Errore: ${error.message || 'Si è verificato un errore durante la rimozione dei duplicati'}`;
        this.isCleaningUp = false;
      }
    );
  }

  /**
   * Verifica lo stato della sincronizzazione tra localStorage e database
   */
  checkSyncStatus() {
    this.isSyncStatusLoading = true;
    
    this.descriptionService.checkSyncStatus().subscribe(
      status => {
        this.syncStatus = status;
        this.isSyncStatusLoading = false;
        console.log('Stato sincronizzazione:', status);
      },
      error => {
        this.isSyncStatusLoading = false;
        console.error('Errore durante il controllo dello stato:', error);
      }
    );
  }
  
  /**
   * Forza una sincronizzazione dal localStorage al database
   */
  forceSyncToDatabase() {
    if (!confirm('Questa operazione sincronizzerà tutti gli articoli locali che non sono ancora presenti nel database. Continuare?')) {
      return;
    }
    
    this.cleanupMessage = 'Sincronizzazione in corso...';
    
    this.descriptionService.forceSyncToDatabase().subscribe(
      success => {
        if (success) {
          this.cleanupMessage = 'Sincronizzazione completata con successo!';
          
          // Aggiorna lo stato della sincronizzazione dopo un breve ritardo
          setTimeout(() => {
            this.checkSyncStatus();
            this.cleanupMessage = '';
          }, 2000);
        } else {
          this.cleanupMessage = 'Sincronizzazione non riuscita. Verifica la connessione al database.';
        }
      },
      error => {
        this.cleanupMessage = `Errore durante la sincronizzazione: ${error.message || 'Si è verificato un errore'}`;
      }
    );
  }
}
