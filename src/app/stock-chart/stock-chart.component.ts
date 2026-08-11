import { Component, Input, OnInit, OnChanges, SimpleChanges, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stock-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chart-container">
      <canvas #chartCanvas></canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      position: relative;
      height: 300px;
      width: 100%;
      margin: 20px 0;
    }
  `]
})
export class StockChartComponent implements OnInit, AfterViewInit, OnChanges {
  @Input() stockData: any;
  @Input() symbol: string = '';
  
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  private chart: any;

  constructor() { }

  ngOnInit(): void {
    console.log('StockChartComponent initialized with data:', this.stockData);
  }

  ngAfterViewInit(): void {
    if (this.stockData) {
      this.renderChart();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['stockData'] && !changes['stockData'].firstChange) {
      this.renderChart();
    }
  }

  private renderChart(): void {
    if (!this.chartCanvas || !this.stockData) {
      console.log('Canvas or stock data not available');
      return;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) {
      console.error('Could not get 2D context from canvas');
      return;
    }

    // Verifica se Chart.js è caricato
    if (typeof window === 'undefined' || !('Chart' in window)) {
      console.error('Chart.js not loaded');
      return;
    }
    
    const ChartJS = (window as any).Chart;

    // Genera dati di esempio per il grafico
    const mockData = this.generateMockChartData();

    // Se esiste già un'istanza del grafico, distruggila
    if (this.chart) {
      this.chart.destroy();
    }

    try {
      // Crea il grafico
      this.chart = new ChartJS(ctx, {
        type: 'line',
        data: {
          labels: mockData.labels,
          datasets: [{
            label: this.symbol || 'Stock Price',
            data: mockData.prices,
            borderColor: '#4CAF50',
            backgroundColor: 'rgba(76, 175, 80, 0.1)',
            borderWidth: 2,
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'top',
            },
            tooltip: {
              mode: 'index',
              intersect: false,
            }
          },
          scales: {
            x: {
              display: true,
              title: {
                display: true,
                text: 'Time'
              }
            },
            y: {
              display: true,
              title: {
                display: true,
                text: 'Price ($)'
              }
            }
          }
        }
      });
      
      console.log('Chart rendered successfully');
    } catch (error) {
      console.error('Error rendering chart:', error);
    }
  }

  /**
   * Genera dati di esempio per il grafico basati sui dati dell'azione
   * @returns Dati per il grafico
   */
  private generateMockChartData(): { labels: string[], prices: number[] } {
    const labels = [];
    const prices = [];
    const basePrice = parseFloat(this.stockData.close);

    // Genera 24 punti dati per rappresentare le ultime 24 ore
    const now = new Date();
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now);
      time.setHours(now.getHours() - i);
      labels.push(time.getHours() + ':00');

      // Genera un prezzo casuale intorno al prezzo di chiusura
      const randomFactor = 0.98 + Math.random() * 0.04; // Tra 0.98 e 1.02
      const price = basePrice * randomFactor;
      prices.push(parseFloat(price.toFixed(2)));
    }

    return { labels, prices };
  }
}