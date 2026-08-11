import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiAnalysisService } from '../ai-analysis.service';
import { finalize } from 'rxjs/operators';
import { environment } from '../../environments/environment';

interface FormattedParagraph {
  type: 'heading' | 'subheading' | 'paragraph' | 'list';
  content?: string;
  items?: string[];
}

@Component({
  selector: 'app-ai-stock-analysis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-stock-analysis.component.html',
  styleUrls: ['./ai-stock-analysis.component.scss']
})
export class AiStockAnalysisComponent implements OnChanges {
  @Input() stockData: any;
  @Output() publishArticle = new EventEmitter<{title: string, content: string}>();
  
  aiAnalysis: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';
  analysisTitle: string = '';
  
  constructor(
    private aiService: AiAnalysisService
  ) {}
  
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['stockData'] && changes['stockData'].currentValue) {
      this.aiAnalysis = '';
      this.errorMessage = '';
      this.analysisTitle = `Analisi di ${this.stockData.symbol}: Prospettive e Tendenze`;
    }
  }
  
  generateAnalysis(): void {
    if (!this.stockData) {
      this.errorMessage = 'Nessun dato disponibile per l\'analisi. Cerca prima un titolo.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.aiAnalysis = '';

    // Timeout di sicurezza aumentato a 120 secondi (2 minuti)
    const timeoutMs = 120000;
    const timeout = setTimeout(() => {
      if (this.isLoading) {
        this.isLoading = false;
        this.errorMessage = 'La richiesta sta impiegando troppo tempo (oltre 2 minuti). La generazione di testo AI potrebbe richiedere più tempo del solito. Riprova più tardi.';
      }
    }, timeoutMs);

    // Utilizziamo il servizio reale
    this.aiService.generateStockAnalysis(this.stockData)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          clearTimeout(timeout);
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Analisi generata con successo', response);

          // Gestione della risposta
          if (typeof response === 'string') {
            this.aiAnalysis = response;
          } else {
            try {
              // Se la risposta è un oggetto e contiene choices
              if (response && response.choices && response.choices.length > 0) {
                const content = response.choices[0].message?.content;
                if (content) {
                  this.aiAnalysis = content;
                } else {
                  throw new Error('Formato risposta non valido');
                }
              } else {
                throw new Error('Risposta senza contenuto valido');
              }
            } catch (e) {
              console.error('Errore nel parsing della risposta:', e);
              // Fallback estremo: usa la risposta così com'è
              this.aiAnalysis = JSON.stringify(response);
            }
          }

          // Se la risposta è vuota o troppo breve, mostra un messaggio di errore
          if (!this.aiAnalysis || this.aiAnalysis.length < 50) {
            this.errorMessage = 'L\'analisi generata è troppo breve o vuota. Riprova.';
          }
        },
        error: (error) => {
          console.error('Errore durante la generazione dell\'analisi:', error);
          
          // Messaggio di errore generico ma utile
          this.errorMessage = 'Non è stato possibile generare l\'analisi. ' + 
            'Il servizio AI potrebbe essere temporaneamente non disponibile. ' +
            'Riprova più tardi o contatta l\'assistenza se il problema persiste.';
        }
      });
  }
  
  publishToArticles(): void {
    if (!this.aiAnalysis) {
      this.errorMessage = 'Genera prima un\'analisi da pubblicare.';
      return;
    }

    // Pulisci il testo Markdown prima della pubblicazione
    const cleanedContent = this.cleanMarkdownForPublication(this.aiAnalysis);

    this.publishArticle.emit({
      title: this.analysisTitle,
      content: cleanedContent
    });

    // Feedback all'utente
    this.errorMessage = '';
    alert('Articolo inviato per la pubblicazione!');
  }
  
  editAnalysisTitle(event: Event): void {
    this.analysisTitle = (event.target as HTMLInputElement).value;
  }

  /**
   * Formatta il contenuto dell'analisi rimuovendo i caratteri Markdown e strutturando il testo
   * @param text Il testo dell'analisi generato dall'AI
   * @returns Un array di paragrafi formattati
   */
  formatAnalysisContent(text: string): FormattedParagraph[] {
    if (!text) return [];

    const paragraphs: FormattedParagraph[] = [];
    
    // Dividiamo il testo in blocchi separati da doppi newline
    const blocks = text.split('\n\n').filter((block: string) => block.trim() !== '');
    
    for (const block of blocks) {
        const trimmedBlock = block.trim();
        
        // Gestione dei titoli principali (# )
        if (trimmedBlock.startsWith('# ')) {
          paragraphs.push({
            type: 'heading',
            content: trimmedBlock.replace(/^# /, '')
          });
        }
        // Gestione dei sottotitoli (## o ###)
        else if (trimmedBlock.startsWith('## ') || trimmedBlock.startsWith('### ')) {
          paragraphs.push({
            type: 'subheading',
            content: trimmedBlock.replace(/^##\s+|^###\s+/, '')
          });
        }
        // Gestione delle liste con trattini (- item)
        else if (trimmedBlock.includes('\n- ') || trimmedBlock.startsWith('- ')) {
          // Se inizia già con un punto elenco
          if (trimmedBlock.startsWith('- ')) {
            const items = trimmedBlock.split('\n- ').map((item: string) => 
              item.startsWith('- ') ? item.substring(2).trim() : item.trim()
            );
            paragraphs.push({
              type: 'list',
              items: items
            });
          } else {
            // Se c'è un paragrafo prima dei punti elenco
            const parts = trimmedBlock.split('\n- ');
            const listTitle = parts[0];
            const rest = parts.slice(1);
            
            // Aggiungi prima il titolo della lista come paragrafo
            if (listTitle && listTitle.trim()) {
              paragraphs.push({
                type: 'paragraph',
                content: listTitle.trim()
              });
            }
            
            // Poi aggiungi la lista
            const items = rest.map((item: string) => item.trim());
            if (items.length > 0) {
              paragraphs.push({
                type: 'list',
                items: items
              });
            }
          }
        }
        // Paragrafi normali, aggiungiamo il supporto per il grassetto
        else {
          paragraphs.push({
            type: 'paragraph',
            content: trimmedBlock
              // Preserviamo il grassetto sostituendo ** con <strong> e </strong>
              .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          });
        }
    }
    
    return paragraphs;
  }

  /**
   * Pulisce il testo Markdown per la pubblicazione come articolo
   * @param text Il testo dell'analisi generato dall'AI
   * @returns Il testo pulito pronto per la pubblicazione
   */
  cleanMarkdownForPublication(text: string): string {
    if (!text) return '';

    // Rimuovi i caratteri Markdown e formatta il testo
    let cleanText = text
      .replace(/^# (.*?)$/gm, '$1') // Rimuovi # dai titoli
      .replace(/^## (.*?)$/gm, '$1') // Rimuovi ## dai sottotitoli
      .replace(/^### (.*?)$/gm, '$1') // Rimuovi ### dai sottosottotitoli
      .replace(/\*\*(.*?)\*\*/g, '$1') // Rimuovi ** dal grassetto
      .replace(/\n- /g, '\n• '); // Sostituisci - con • per le liste

    return cleanText;
  }
}
