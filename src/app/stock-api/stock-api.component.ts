import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StockService } from '../stock.service';

@Component({
  selector: 'app-stock-api',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './stock-api.component.html',
  styleUrls: ['./stock-api.component.scss']
})
export class StockApiComponent implements OnInit {
  stockSymbol: string = '';
  stockData: any = null;
  errorMessage: string = '';

  constructor(private stockService: StockService) {}

  ngOnInit(): void {}

  getStockData(): void {
    if (!this.stockSymbol.trim()) {
      this.errorMessage = 'Please enter a stock symbol to fetch data.';
      return;
    }

    this.stockService.getStockData(this.stockSymbol).subscribe(
      (data) => {
        this.stockData = data;
        this.errorMessage = '';
      },
      (error) => {
        console.error('Error fetching stock data:', error);
        this.errorMessage = 'Could not fetch data for the symbol. Please check the symbol and try again.';
        this.stockData = null;
      }
    );
  }
}