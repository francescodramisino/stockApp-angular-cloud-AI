# Contributing to StocksApp

Grazie per il tuo interesse nel contribuire a StocksApp! 🎉

Questo documento fornisce linee guida e procedure per contribuire al progetto.

## 📋 Indice

- [Code of Conduct](#code-of-conduct)
- [Come Iniziare](#come-iniziare)
- [Segnalazione di Bug](#segnalazione-di-bug)
- [Richiesta di Nuove Feature](#richiesta-di-nuove-feature)
- [Pull Request](#pull-request)
- [Style Guide](#style-guide)
- [Commit Messages](#commit-messages)

---

## Code of Conduct

Questo progetto aderisce al **Contributor Covenant Code of Conduct**.
Partecipando, accetti di rispettare questo codice. Per segnalare comportamenti inaccettabili, contatta il maintainer.

---

## Come Iniziare

### 1. Prepara l'Ambiente

```bash
git clone https://github.com/YOUR_USERNAME/stocksApp.git
cd stocksApp
npm install
cd api && npm install && cd ..
```

### 2. Configura il Locale

Segui [SETUP_LOCAL.md](SETUP_LOCAL.md) per configurare le chiavi API in locale.

### 3. Crea un Branch

```bash
git checkout -b feature/la-tua-feature
```

### 4. Fai le Modifiche

Lavora sul tuo branch, testando frequentemente.

---

## Segnalazione di Bug

### Prima di Segnalare

- Verifica che il bug non sia già segnalato (Issues)
- Assicurati di usare le ultime dipendenze: `npm update`
- Testa su multiple versioni di Node.js e browser

### Come Segnalare

Apri un [Issue](https://github.com/your-repo/stocksApp/issues/new) con:

```markdown
## Descrizione del Bug
[Descrivi il problema in modo chiaro]

## Passaggi per Riprodurre
1. Vai a '...'
2. Clicca '...'
3. Vedi l'errore

## Comportamento Atteso
[Cosa dovrebbe accadere]

## Comportamento Attuale
[Cosa accade effettivamente]

## Screenshot (se applicabile)
[Allega screenshot o video]

## Ambiente
- Node: [es. v18.12.0]
- npm: [es. 9.0.0]
- Browser: [es. Chrome 120]
- OS: [es. macOS 14.1]
```

---

## Richiesta di Nuove Feature

### Come Richiedere

Apri un [Issue](https://github.com/your-repo/stocksApp/issues/new) con il label `enhancement`:

```markdown
## Descrizione della Feature
[Descrivi cosa vuoi aggiungere]

## Problema che Risolve
[Quale problema affronterebbe questa feature?]

## Soluzione Proposta
[Come pensi che dovrebbe funzionare?]

## Alternativa
[Ci sono altre approcci possibili?]

## Caso d'Uso
[Quando / perché questa feature sarebbe utile?]
```

---

## Pull Request

### Procedura

1. **Assicurati che il tuo branch sia aggiornato**
   ```bash
   git fetch origin
   git rebase origin/main
   ```

2. **Testa il tuo codice**
   ```bash
   npm test
   npm run build  # Nessun errore di build
   ```

3. **Verifica che non ci siano segreti**
   ```bash
   # Assicurati che nessun secret sia esposto
   git diff origin/main | grep -i "key\|secret\|token\|password"
   ```

4. **Crea la Pull Request**
   - Titolo: chiaro e conciso (es. "feat: Add AI sentiment analysis panel")
   - Descrizione: seguire il template sottostante

### Template PR

```markdown
## Descrizione
[Descrivi le modifiche in dettaglio]

## Tipo di Cambiamento
- [ ] Bug fix
- [ ] Nuova feature
- [ ] Breaking change
- [ ] Aggiornamento documentazione

## Testing
- [ ] Ho testato le modifiche localmente
- [ ] I test attuali passano
- [ ] Ho aggiunto nuovi test (se applicabile)

## Checklist
- [ ] Il mio codice segue lo style guide del progetto
- [ ] Ho aggiornato la documentazione necessaria
- [ ] Non ho introdotto warningss o segreti
- [ ] Nessun file di configurazione sensibile è stato committato
```

### Requisiti PR

Affinché una PR sia approvata:

✅ Passa tutti i test
✅ Nessun segreto esposto
✅ Segue lo style guide
✅ Include cambini di documentazione se necessari
✅ Ha almeno 1 approvazione

---

## Style Guide

### TypeScript / Angular

```typescript
// ✅ Buono
export class StockService {
  private apiKey = 'KEY_DA_AGGIUNGERE'; // Placeholder, mai veri segreti
  
  getStockData(symbol: string): Observable<Stock> {
    return this.http.get<Stock>(`${this.apiUrl}?symbol=${symbol}`);
  }
}

// ❌ Male
export class StockService {
  private apiKey = 'sk-real-api-key-123'; // Mai fare!
  
  getStockData(symbol) {  // Tipo mancante
    return this.http.get(`${this.apiUrl}?symbol=${symbol}`);
  }
}
```

### Linee Guida

- ✅ Usa standalone components (Angular 18+)
- ✅ Scrivi moduli in TypeScript strict mode
- ✅ Usa `Observable` per operazioni async
- ✅ Digita sempre le variabili e i return types
- ✅ Commenta codice complesso
- ❌ Evita `any` type
- ❌ Evita `var`, usa `const` e `let`
- ❌ Evita API keys nel codice, usa variables globali

### Nombering Conventions

- `components`: `*.component.ts` (kebab-case folder)
- `services`: `*.service.ts` (kebab-case folder)
- `classes/interfaces`: `PascalCase`
- `variables/functions`: `camelCase`
- `constants`: `UPPER_SNAKE_CASE`

### SCSS

```scss
// ✅ Buono
.stock-card {
  display: flex;
  gap: 1rem;
  
  &__title {
    font-size: 1.5rem;
    font-weight: bold;
  }
}

// ❌ Male
.stockCard {  // Usa kebab-case
  display:flex;gap:1rem;  // Formattazione
}
```

---

## Commit Messages

Seguiamo **Conventional Commits**:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Tipi di Commit

- `feat`: Nuova feature
- `fix`: Bug fix
- `docs`: Documentazione
- `style`: Formattazione (non cambia logica)
- `refactor`: Refactoring senza cambiar behavior
- `test`: Aggiunta/modifica test
- `chore`: Dipendenze, build config, etc.
- `perf`: Performance improvement
- `ci`: CI/CD configuration

### Esempi

```bash
# Buono
git commit -m "feat(stock-chart): Add real-time price update"
git commit -m "fix(auth): Handle session timeout correctly"
git commit -m "docs: Update setup instructions"
git commit -m "test(stock-service): Add Alpha Vantage mock tests"

# Male
git commit -m "update"
git commit -m "fixed stuff"
git commit -m "WIP"
```

---

## Linting e Formatting

```bash
# Esegui linter
npm run lint

# Auto-formatta con Prettier (se configurato)
npm run format
```

---

## Testing

```bash
# Esegui tutti i test
npm test

# Test con coverage
npm run test:cov

# Test watch mode
npm run test:watch
```

Scrivi test per:
- ✅ Nuove feature
- ✅ Bug fix (TDD: scrivi il test prima del fix)
- ✅ Casi limite e errori

---

## Documentazione

Se aggiungi feature:

1. **Update README.md** - Aggiungi alla sezione appropriata
2. **Add JSDoc comments** - Documenta punti d'ingresso pubblici
3. **Update SETUP_LOCAL.md** - Se necessarie configurazioni nuove
4. **Add inline comments** - Per logica complessa

```typescript
/**
 * Recupera dati borsistici in tempo reale da Alpha Vantage.
 * 
 * @param symbol - Simbolo dell'azione (es. 'AAPL')
 * @returns Observable di dati quotazionali
 * 
 * @example
 * this.stockService.getStockData('AAPL').subscribe(data => {
 *   console.log(data.close);
 * });
 */
getStockData(symbol: string): Observable<Stock> {
  // implementazione
}
```

---

## Questions?

- 📖 Consulta [README.md](README.md)
- 📋 Leggi [SETUP_LOCAL.md](SETUP_LOCAL.md)
- 💬 Apri una [Discussion](https://github.com/your-repo/stocksApp/discussions)
- ⚠️ Segnala bug in [Issues](https://github.com/your-repo/stocksApp/issues)

---

**Grazie per il tuo contributo! 🚀**
