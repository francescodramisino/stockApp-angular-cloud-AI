import { Component, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  isMobileMenuOpen = false;
  
  constructor() {}

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  // Chiudi il menu mobile quando la finestra viene ridimensionata a dimensioni desktop
  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    if (event.target.innerWidth > 768) {
      this.isMobileMenuOpen = false;
    }
  }

  // Chiudi il menu mobile quando si fa clic all'esterno
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: any): void {
    const menuButton = document.querySelector('.mobile-menu-btn');
    const navbar = document.querySelector('.navbar');

    if (this.isMobileMenuOpen &&
        event.target !== menuButton &&
        !menuButton?.contains(event.target) &&
        event.target !== navbar &&
        !navbar?.contains(event.target)) {
      this.isMobileMenuOpen = false;
    }
  }
}
