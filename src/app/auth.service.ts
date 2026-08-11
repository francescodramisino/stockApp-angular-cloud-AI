import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { sha256 } from 'js-sha256'; // Libreria per hashing SHA-256

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticated = false;
  // Salt univoco per aumentare la sicurezza dell'hashing
  private readonly SALT = 'StocksApp2025SecureSalt';
  // SHA-256 di "admin" + SALT
  private readonly HASHED_PASSWORD = '9780c0ded01435c0efa480f085f3d599eefbd415a183e38c8940ccaa1c2961d8';

  constructor(private router: Router) {}

  login(username: string, password: string): boolean {
    // Aggiungo il salt alla password prima di calcolare l'hash
    const inputHashedPassword = sha256(password + this.SALT);
    
    if (username === 'admin' && inputHashedPassword === this.HASHED_PASSWORD) {
      this.isAuthenticated = true;
      sessionStorage.setItem('isAdminAuthenticated', 'true'); // Memorizza in sessionStorage
      return true;
    }
    return false;
  }

  logout(): void {
    this.isAuthenticated = false;
    sessionStorage.removeItem('isAdminAuthenticated');
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    // Verifica sia nello stato del servizio che in sessionStorage
    return this.isAuthenticated || sessionStorage.getItem('isAdminAuthenticated') === 'true';
  }
}