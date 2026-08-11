import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, of, tap, forkJoin, finalize, map, switchMap } from 'rxjs';
import { environment } from '../environments/environment';

export interface Article {
  id?: string;
  title: string;
  description: string;
  _persisted?: boolean; // Flag interno per tracciare se l'articolo è stato salvato nel database
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root',
})
export class DescriptionService {
  private descriptions: Article[] = [];
  private descriptionsSubject = new BehaviorSubject<Article[]>([]);
  descriptions$ = this.descriptionsSubject.asObservable();

  // URL dell'API (relativo per Azure Static Web Apps)
  private apiUrl = environment.articlesApiUrl;
  
  // Chiave per localStorage
  private storageKey = environment.localStorageKey || 'descriptions';
  
  // Flag per indicare se usare localStorage come storage principale
  private useLocalStorage = environment.useLocalStorage || false;
  
  // Flag per indicare se è in corso una sincronizzazione
  private isSyncing = false;
  
  // Intervallo di sincronizzazione
  private syncInterval = environment.syncInterval || 60000; // Default: 1 minuto
  
  // Timer per la sincronizzazione periodica
  private syncTimer: any = null;

  constructor(private http: HttpClient) {
    // Verifica la connessione al database prima di caricare gli articoli
    this.checkDatabaseConnection().subscribe(isConnected => {
      console.log('Connessione al database:', isConnected ? 'OK' : 'Fallita');
      this.loadArticles();
      
      // Avvia la sincronizzazione periodica se non stiamo usando localStorage come storage principale
      if (!this.useLocalStorage) {
        this.startPeriodicSync();
      }
    });
  }
  
  /**
   * Avvia la sincronizzazione periodica con il database
   */
  private startPeriodicSync(): void {
    // Pulisci eventuali timer esistenti
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }
    
    // Imposta un nuovo timer per la sincronizzazione periodica
    this.syncTimer = setInterval(() => {
      if (!this.useLocalStorage && !this.isSyncing) {
        console.log('Sincronizzazione periodica avviata');
        this.syncToDatabase();
      }
    }, this.syncInterval);
    
    console.log(`Sincronizzazione periodica impostata ogni ${this.syncInterval / 1000} secondi`);
  }
  
  /**
   * Ferma la sincronizzazione periodica
   */
  private stopPeriodicSync(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
      console.log('Sincronizzazione periodica fermata');
    }
  }

  /**
   * Carica gli articoli dal database o da localStorage
   */
  loadArticles(): void {
    // Prima carica da localStorage per avere dati immediati
    const savedDescriptions = localStorage.getItem(this.storageKey);
    if (savedDescriptions) {
      try {
        this.descriptions = JSON.parse(savedDescriptions);
        this.descriptionsSubject.next([...this.descriptions]);
        console.log('Articoli caricati da localStorage:', this.descriptions.length);
      } catch (e) {
        console.error('Errore nel parsing degli articoli da localStorage:', e);
        this.descriptions = [];
      }
    }

    // Se useLocalStorage è true, non tentare di caricare dal database
    if (this.useLocalStorage) {
      console.log('Utilizzo localStorage come storage principale');
      return;
    }

    console.log('Caricamento articoli dal database...');
    
    // Poi prova a caricare dal database (questa è la fonte principale)
    this.http.get<Article[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Errore nel caricamento degli articoli dal database:', error);
        // Se c'è un errore, attiva useLocalStorage per evitare ulteriori tentativi
        this.useLocalStorage = true;
        this.stopPeriodicSync();
        return of(this.descriptions); // Usa i dati già caricati da localStorage
      })
    ).subscribe(articles => {
      if (articles && articles.length > 0) {
        console.log('Articoli caricati dal database:', articles.length);
        
        // Verifichiamo se ci sono articoli locali che non sono nel database
        const localOnlyArticles = this.descriptions.filter(localArticle => 
          !articles.some(dbArticle => 
            dbArticle.id === localArticle.id || 
            dbArticle.title.trim().toLowerCase() === localArticle.title.trim().toLowerCase()
          )
        );
        
        if (localOnlyArticles.length > 0) {
          console.log(`Trovati ${localOnlyArticles.length} articoli solo in localStorage`);
          // Marca questi articoli come non persistiti per sincronizzarli manualmente in seguito
          localOnlyArticles.forEach(article => {
            article._persisted = false;
          });
        }
        
        // Assicurati che tutti gli articoli dal database siano marcati come persistiti
        articles.forEach(article => {
          article._persisted = true;
        });
        
        // Usa gli articoli del database come fonte principale
        this.descriptions = articles;
        
        // Aggiorna localStorage con i dati dal database
        localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
        this.descriptionsSubject.next([...this.descriptions]);
        console.log('localStorage aggiornato con i dati dal database');
      } else {
        // Se il database è vuoto ma localStorage ha dati, non sincronizziamo automaticamente
        // per evitare duplicazioni indesiderate
        if (this.descriptions.length > 0) {
          console.log('Database vuoto, gli articoli sono disponibili solo in localStorage');
          // Marchiamo tutti come non persistiti per la sincronizzazione manuale futura
          this.descriptions.forEach(article => {
            article._persisted = false;
          });
          // NON facciamo syncToDatabase automaticamente
          // this.syncToDatabase();
        } else {
          console.log('Nessun articolo trovato nel database o in localStorage');
        }
      }
    });
  }
  
  /**
   * Sincronizza gli articoli tra localStorage e database
   * @param articles Articoli da sincronizzare
   * @param direction Direzione della sincronizzazione ('fromDatabase' o 'toDatabase')
   */
  private syncArticles(articles: Article[], direction: 'fromDatabase' | 'toDatabase'): void {
    if (this.isSyncing) return;
    this.isSyncing = true;
    
    try {
      if (direction === 'fromDatabase') {
        // Unisci gli articoli dal database con quelli in localStorage
        // Usa l'ID come chiave per evitare duplicati
        const mergedArticles = [...this.descriptions];
        
        articles.forEach(dbArticle => {
          const existingIndex = mergedArticles.findIndex(a => a.id === dbArticle.id);
          if (existingIndex >= 0) {
            // Se l'articolo esiste già, controlla quale versione è più recente
            const localArticle = mergedArticles[existingIndex];
            const dbUpdatedAt = dbArticle.updatedAt ? new Date(dbArticle.updatedAt) : new Date(0);
            const localUpdatedAt = localArticle.updatedAt ? new Date(localArticle.updatedAt) : new Date(0);
            
            if (dbUpdatedAt > localUpdatedAt) {
              // La versione del database è più recente
              mergedArticles[existingIndex] = dbArticle;
            }
          } else {
            // Articolo nuovo dal database
            mergedArticles.push(dbArticle);
          }
        });
        
        this.descriptions = mergedArticles;
        this.descriptionsSubject.next([...this.descriptions]);
        
        // Aggiorna localStorage con i dati uniti
        localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
      } else {
        // Sincronizza da localStorage a database
        // Questo verrà gestito dal metodo syncToDatabase
      }
    } finally {
      this.isSyncing = false;
    }
  }
  
  /**
   * Sincronizza gli articoli da localStorage al database
   */
  private syncToDatabase(): void {
    if (this.isSyncing || this.useLocalStorage || this.descriptions.length === 0) {
      console.log('Sincronizzazione saltata:', 
        this.isSyncing ? 'Sincronizzazione già in corso' : 
        this.useLocalStorage ? 'Utilizzo localStorage come storage principale' : 
        'Nessun articolo da sincronizzare');
      return;
    }
    
    console.log(`Avvio sincronizzazione di ${this.descriptions.length} articoli verso il database...`);
    this.isSyncing = true;
    
    // Per prima cosa, otteniamo l'elenco degli articoli presenti nel database
    // per evitare di creare duplicati
    this.http.get<Article[]>(this.apiUrl).pipe(
      catchError(() => of([]))
    ).subscribe(existingArticles => {
      // Filtra solo gli articoli che non sono già presenti nel database
      // o che necessitano di aggiornamento
      const articlesToSync = this.descriptions.filter(localArticle => {
        // Se l'articolo è già marcato come persistito, lo sincronizziamo solo se modificato
        if (localArticle._persisted) {
          // Verifichiamo se la versione locale è più recente di quella nel database
          const existingArticle = existingArticles.find(a => a.id === localArticle.id);
          if (!existingArticle) return true; // L'articolo non esiste più nel database
          
          const localUpdated = localArticle.updatedAt ? new Date(localArticle.updatedAt) : new Date(0);
          const remoteUpdated = existingArticle.updatedAt ? new Date(existingArticle.updatedAt) : new Date(0);
          
          return localUpdated > remoteUpdated;
        }
        
        // Se non è persistito, verifichiamo che non esista già un articolo con lo stesso id o titolo
        // Questo aiuta a prevenire la duplicazione di articoli con stesso titolo ma diverso ID
        // Utilizziamo un confronto normalizzato dei titoli per maggiore sicurezza
        const normalizedLocalTitle = localArticle.title.trim().toLowerCase();
        return !existingArticles.some(a => 
          a.id === localArticle.id || 
          (a.title && a.title.trim().toLowerCase() === normalizedLocalTitle)
        );
      });
      
      console.log(`Filtrati ${articlesToSync.length} articoli su ${this.descriptions.length} da sincronizzare...`);
      
      if (articlesToSync.length === 0) {
        this.isSyncing = false;
        return;
      }
      
      // Crea un array di richieste per sincronizzare ogni articolo
      const syncRequests = articlesToSync.map(article => {
        // Assicurati che ogni articolo abbia un ID
        if (!article.id) {
          article.id = Date.now().toString() + Math.random().toString(36).substring(2, 9);
        }
        
        // Assicurati che ogni articolo abbia i timestamp
        if (!article.createdAt) {
          article.createdAt = new Date().toISOString();
        }
        if (!article.updatedAt) {
          article.updatedAt = new Date().toISOString();
        }
        
        // Se l'articolo esiste già nel database, usa PUT, altrimenti usa POST
        const method = article._persisted ? 'put' : 'post';
        const url = method === 'put' ? `${this.apiUrl}/${article.id}` : this.apiUrl;
        
        return this.http[method](url, article).pipe(
          tap((savedArticle: any) => {
            if (savedArticle) {
              // Marca l'articolo come persistito
              savedArticle._persisted = true;
              console.log(`Articolo ${article.id} sincronizzato con successo`);
            }
          }),
          catchError(error => {
            console.error(`Errore nella sincronizzazione dell'articolo ${article.id}:`, error);
            // Se c'è un errore di connessione, attiva useLocalStorage
            if (error.status === 0 || error.status >= 500) {
              this.useLocalStorage = true;
              this.stopPeriodicSync();
            }
            return of(null);
          })
        );
      });
      
      // Esegui tutte le richieste in parallelo
      forkJoin(syncRequests).pipe(
        finalize(() => {
          this.isSyncing = false;
        })
      ).subscribe(results => {
        const successCount = results.filter(r => r !== null).length;
        console.log(`Sincronizzazione completata: ${successCount}/${articlesToSync.length} articoli sincronizzati`);
        
        // Aggiorna gli articoli locali con quelli sincronizzati
        if (successCount > 0) {
          // Filtra i risultati validi
          const validResults = results.filter(r => r !== null) as any[];
          
          // Aggiorna gli articoli locali
          validResults.forEach((savedArticle: any) => {
            const index = this.descriptions.findIndex(a => a.id === savedArticle.id);
            if (index >= 0) {
              this.descriptions[index] = savedArticle;
            }
          });
          
          // Aggiorna il subject e localStorage
          this.descriptionsSubject.next([...this.descriptions]);
          localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
        }
      });
    });
  }

  /**
   * Aggiunge un nuovo articolo
   */
  addDescription(title: string, description: string): void {
    // Verifica se esiste già un articolo con lo stesso titolo
    const normalizedTitle = title.trim().toLowerCase();
    const existingIndex = this.descriptions.findIndex(
      article => article.title.trim().toLowerCase() === normalizedTitle
    );
    
    if (existingIndex >= 0) {
      console.warn('Esiste già un articolo con questo titolo. L\'articolo non verrà duplicato.');
      // Aggiorna l'articolo esistente invece di crearne uno nuovo
      this.updateDescription(existingIndex, title, description);
      return;
    }
    
    // Genera un ID univoco basato sul timestamp e un valore casuale
    const newArticle: Article = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
      title,
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _persisted: false // Inizialmente non persistito
    };

    // Prima salva in localStorage per garantire la persistenza immediata
    this.descriptions.push(newArticle);
    this.descriptionsSubject.next([...this.descriptions]);
    localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
    
    console.log('Articolo salvato in localStorage:', newArticle);

    // Se useLocalStorage è true, non tentare di salvare nel database
    if (this.useLocalStorage) {
      return;
    }

    // Poi prova a salvare nel database
    this.http.post<Article>(this.apiUrl, newArticle).pipe(
      tap(savedArticle => {
        console.log('Articolo salvato nel database:', savedArticle);
        
        // Aggiorna l'articolo con i dati dal database (potrebbe avere campi aggiuntivi)
        const index = this.descriptions.findIndex(a => a.id === newArticle.id);
        if (index >= 0) {
          // Marca l'articolo come persistito
          savedArticle._persisted = true;
          
          this.descriptions[index] = savedArticle;
          this.descriptionsSubject.next([...this.descriptions]);
          localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
        }
      }),
      catchError(error => {
        console.error('Errore nel salvataggio dell\'articolo nel database:', error);
        
        // Se c'è un errore di connessione, attiva useLocalStorage
        if (error.status === 0 || error.status >= 500) {
          this.useLocalStorage = true;
          this.stopPeriodicSync();
          console.warn('Passaggio a localStorage come storage principale a causa di errori di connessione');
        } else {
          // Altrimenti, programma una sincronizzazione futura
          setTimeout(() => {
            if (!this.useLocalStorage) {
              this.syncToDatabase();
            }
          }, 30000); // Riprova tra 30 secondi
        }
        
        return of(newArticle);
      })
    ).subscribe();
  }

  /**
   * Elimina un articolo
   */
  deleteDescription(index: number): void {
    const article = this.descriptions[index];
    
    if (!article) {
      console.error('Tentativo di eliminare un articolo inesistente:', index);
      return;
    }
    
    // Prima rimuovi da localStorage per garantire la persistenza immediata
    this.descriptions.splice(index, 1);
    this.descriptionsSubject.next([...this.descriptions]);
    localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
    
    console.log('Articolo eliminato da localStorage:', article);
    
    // Se l'articolo non ha un ID o useLocalStorage è true, non tentare di eliminarlo dal database
    if (!article.id || this.useLocalStorage) {
      return;
    }
    
    // Poi prova a eliminarlo dal database
    this.http.delete(`${this.apiUrl}/${article.id}`).pipe(
      tap(() => {
        console.log('Articolo eliminato dal database:', article.id);
      }),
      catchError(error => {
        console.error('Errore nell\'eliminazione dell\'articolo dal database:', error);
        
        // Se c'è un errore di connessione, attiva useLocalStorage
        if (error.status === 0 || error.status >= 500) {
          this.useLocalStorage = true;
          this.stopPeriodicSync();
          console.warn('Passaggio a localStorage come storage principale a causa di errori di connessione');
        }
        
        return of(null);
      })
    ).subscribe();
  }

  /**
   * Ottiene un singolo articolo per ID
   */
  getArticle(id: string): Observable<Article> {
    // Prima cerca nell'array locale
    const localArticle = this.descriptions.find(a => a.id === id);
    
    if (localArticle) {
      console.log('Articolo trovato in localStorage:', localArticle);
      return of(localArticle);
    }
    
    // Se useLocalStorage è true o non è stato trovato localmente, non tentare di recuperarlo dal database
    if (this.useLocalStorage) {
      return of({ title: '', description: '' });
    }
    
    // Prova a recuperarlo dal database
    return this.http.get<Article>(`${this.apiUrl}/${id}`).pipe(
      tap(article => {
        console.log('Articolo recuperato dal database:', article);
      }),
      catchError(error => {
        console.error('Errore nel recupero dell\'articolo dal database:', error);
        // Se c'è un errore, attiva useLocalStorage per evitare ulteriori tentativi
        this.useLocalStorage = true;
        return of({ title: '', description: '' });
      })
    );
  }

  /**
   * Migra i dati da localStorage al database
   */
  migrateLocalDataToDatabase(): Observable<any> {
    // Se useLocalStorage è true, non tentare di migrare i dati
    if (this.useLocalStorage) {
      return of({ message: 'Utilizzo localStorage come storage principale, migrazione non necessaria' });
    }
    
    // Recupera i dati da localStorage
    const savedDescriptions = localStorage.getItem(this.storageKey);
    if (!savedDescriptions) {
      return of({ message: 'Nessun dato da migrare' });
    }

    try {
      const articles = JSON.parse(savedDescriptions);
      
      if (articles.length === 0) {
        return of({ message: 'Nessun dato da migrare' });
      }
      
      // Usa syncToDatabase per migrare i dati
      this.syncToDatabase();
      
      return of({ message: `Migrazione avviata per ${articles.length} articoli` });
    } catch (e: any) {
      console.error('Errore nel parsing degli articoli da localStorage:', e);
      return of({ error: 'Impossibile leggere i dati da migrare', details: e.message });
    }
  }
  
  /**
   * Verifica lo stato della connessione al database
   */
  checkDatabaseConnection(): Observable<boolean> {
    return this.http.get<any>(`${this.apiUrl}/health`).pipe(
      map(() => true),
      catchError(() => {
        this.useLocalStorage = true;
        this.stopPeriodicSync();
        return of(false);
      })
    );
  }
  
  /**
   * Forza una sincronizzazione manuale con il database
   * @returns Observable che indica se la sincronizzazione è riuscita
   */
  forceSyncToDatabase(): Observable<boolean> {
    // Se non ci sono articoli, non c'è niente da sincronizzare
    if (this.descriptions.length === 0) {
      return of(true);
    }
    
    // Verifica prima la connessione al database
    return this.checkDatabaseConnection().pipe(
      switchMap(isConnected => {
        if (!isConnected) {
          console.error('Impossibile sincronizzare: connessione al database non disponibile');
          return of(false);
        }
        
        // Disattiva useLocalStorage per permettere la sincronizzazione
        this.useLocalStorage = false;
        
        // Avvia la sincronizzazione
        this.syncToDatabase();
        
        // Riavvia la sincronizzazione periodica
        this.startPeriodicSync();
        
        return of(true);
      })
    );
  }

  /**
   * Restituisce la chiave utilizzata per il localStorage
   */
  getStorageKey(): string {
    return this.storageKey;
  }

  /**
   * Carica gli articoli solo dal database, ignorando il localStorage
   */
  loadArticlesFromDatabaseOnly(): void {
    // Resetta l'array degli articoli
    this.descriptions = [];
    this.descriptionsSubject.next([]);
    
    console.log('Caricamento articoli solo dal database...');
    
    // Carica dal database
    this.http.get<Article[]>(this.apiUrl).pipe(
      catchError(error => {
        console.error('Errore nel caricamento degli articoli dal database:', error);
        return of([]);
      })
    ).subscribe(articles => {
      if (articles && articles.length > 0) {
        console.log('Articoli caricati dal database:', articles.length);
        
        // Marca tutti gli articoli dal database come persistiti
        articles.forEach(article => {
          article._persisted = true;
        });
        
        // Aggiorna gli articoli locali con quelli dal database
        this.descriptions = articles;
        this.descriptionsSubject.next([...this.descriptions]);
        
        // Aggiorna localStorage con i dati dal database
        localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
        console.log('localStorage aggiornato con i dati dal database');
      } else {
        console.log('Nessun articolo trovato nel database');
      }
    });
  }

  /**
   * Aggiorna un articolo esistente
   */
  updateDescription(index: number, title: string, description: string): void {
    const article = this.descriptions[index];
    
    if (!article) {
      console.error('Tentativo di aggiornare un articolo inesistente:', index);
      return;
    }
    
    // Aggiorna i dati dell'articolo
    article.title = title;
    article.description = description;
    article.updatedAt = new Date().toISOString();
    
    // Aggiorna in localStorage
    this.descriptionsSubject.next([...this.descriptions]);
    localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
    
    console.log('Articolo aggiornato in localStorage:', article);
    
    // Se useLocalStorage è true o l'articolo non ha un ID, non tentare di aggiornarlo nel database
    if (this.useLocalStorage || !article.id) {
      return;
    }
    
    // Poi prova ad aggiornarlo nel database
    this.http.put<Article>(`${this.apiUrl}/${article.id}`, article).pipe(
      tap(updatedArticle => {
        console.log('Articolo aggiornato nel database:', updatedArticle);
        
        // Aggiorna l'articolo con i dati dal database (potrebbe avere campi aggiuntivi)
        if (updatedArticle) {
          // Marca l'articolo come persistito
          updatedArticle._persisted = true;
          
          this.descriptions[index] = updatedArticle;
          this.descriptionsSubject.next([...this.descriptions]);
          localStorage.setItem(this.storageKey, JSON.stringify(this.descriptions));
        }
      }),
      catchError(error => {
        console.error('Errore nell\'aggiornamento dell\'articolo nel database:', error);
        
        // Se c'è un errore di connessione, attiva useLocalStorage
        if (error.status === 0 || error.status >= 500) {
          this.useLocalStorage = true;
          if (this.syncTimer) {
            clearInterval(this.syncTimer);
            this.syncTimer = null;
            console.log('Sincronizzazione periodica fermata');
          }
          console.warn('Passaggio a localStorage come storage principale a causa di errori di connessione');
        } else {
          // Altrimenti, programma una sincronizzazione futura
          setTimeout(() => {
            if (!this.useLocalStorage && !this.isSyncing) {
              console.log('Sincronizzazione periodica avviata');
              this.syncToDatabase();
            }
          }, 30000); // Riprova tra 30 secondi
        }
        
        return of(article);
      })
    ).subscribe();
  }

  /**
   * Rimuove gli articoli duplicati nel database
   * @returns Observable con il risultato dell'operazione
   */
  removeDuplicatesFromDatabase(): Observable<any> {
    if (this.useLocalStorage) {
      return of({ success: false, message: "Operazione non supportata in modalità localStorage" });
    }
    
    // Verifica prima la connessione al database
    return this.checkDatabaseConnection().pipe(
      switchMap(isConnected => {
        if (!isConnected) {
          return of({ success: false, message: "Connessione al database non disponibile" });
        }
        
        console.log('Avvio rimozione duplicati...');
        
        // Ottieni tutti gli articoli dal database
        return this.http.get<Article[]>(this.apiUrl).pipe(
          switchMap(dbArticles => {
            if (!dbArticles || dbArticles.length === 0) {
              return of({ success: true, message: "Nessun articolo nel database" });
            }
            
            // Raggruppa gli articoli per titolo
            const groupedByTitle: { [key: string]: Article[] } = {};
            dbArticles.forEach(article => {
              if (!groupedByTitle[article.title]) {
                groupedByTitle[article.title] = [];
              }
              groupedByTitle[article.title].push(article);
            });
            
            // Trova i duplicati (articoli con lo stesso titolo)
            const duplicates: { [key: string]: Article[] } = {};
            Object.keys(groupedByTitle).forEach(title => {
              if (groupedByTitle[title].length > 1) {
                duplicates[title] = groupedByTitle[title].slice(1); // Conserva solo il primo
              }
            });
            
            // Se non ci sono duplicati, termina
            const duplicateCount = Object.values(duplicates).reduce((acc, arr) => acc + arr.length, 0);
            if (duplicateCount === 0) {
              return of({ success: true, message: "Nessun duplicato trovato nel database" });
            }
            
            console.log(`Trovati ${duplicateCount} articoli duplicati`);
            
            // Elimina i duplicati
            const deleteRequests: Observable<any>[] = [];
            Object.values(duplicates).forEach(duplicateArticles => {
              duplicateArticles.forEach(article => {
                deleteRequests.push(
                  this.http.delete(`${this.apiUrl}/${article.id}`).pipe(
                    catchError(error => {
                      console.error(`Errore nell'eliminazione dell'articolo duplicato ${article.id}:`, error);
                      return of(null);
                    })
                  )
                );
              });
            });
            
            if (deleteRequests.length === 0) {
              return of({ success: true, message: "Nessuna operazione di eliminazione necessaria" });
            }
            
            // Esegui le eliminazioni in sequenza per evitare un carico eccessivo
            return forkJoin(deleteRequests).pipe(
              map(results => {
                const successCount = results.filter(r => r !== null).length;
                return { 
                  success: true, 
                  message: `Eliminati ${successCount}/${duplicateCount} articoli duplicati` 
                };
              })
            );
          })
        );
      }),
      catchError(error => {
        console.error('Errore durante la rimozione dei duplicati:', error);
        return of({ success: false, message: `Errore: ${error.message}` });
      })
    );
  }
  
  /**
   * Verifica lo stato della sincronizzazione e dei possibili duplicati
   * @returns Observable con lo stato della sincronizzazione
   */
  checkSyncStatus(): Observable<any> {
    if (this.useLocalStorage) {
      return of({ 
        useLocalStorage: true, 
        localArticles: this.descriptions.length,
        message: "Utilizzo localStorage come storage principale"
      });
    }
    
    return this.http.get<Article[]>(this.apiUrl).pipe(
      map(dbArticles => {
        // Conteggio articoli presenti solo localmente
        const localOnly = this.descriptions.filter(localArticle => 
          !dbArticles.some(dbArticle => 
            dbArticle.id === localArticle.id || 
            dbArticle.title.trim().toLowerCase() === localArticle.title.trim().toLowerCase()
          )
        ).length;
        
        // Ricerca di possibili duplicati nel database
        const titleCounts: {[title: string]: number} = {};
        dbArticles.forEach(article => {
          const normalizedTitle = article.title.trim().toLowerCase();
          titleCounts[normalizedTitle] = (titleCounts[normalizedTitle] || 0) + 1;
        });
        
        // Filtra solo i titoli duplicati
        const duplicateTitles = Object.entries(titleCounts)
          .filter(([_, count]) => count > 1)
          .map(([title]) => title);
        
        return {
          useLocalStorage: false,
          localArticles: this.descriptions.length,
          dbArticles: dbArticles.length,
          localOnly: localOnly,
          possibleDuplicates: duplicateTitles.length,
          duplicateTitlesList: duplicateTitles,
          isSyncing: this.isSyncing
        };
      }),
      catchError(error => {
        return of({
          useLocalStorage: true,
          localArticles: this.descriptions.length,
          error: error.message || 'Errore nella connessione al database',
          message: "Impossibile controllare lo stato della sincronizzazione"
        });
      })
    );
  }
}