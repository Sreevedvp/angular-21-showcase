import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Angular 21 Showcase');
  protected readonly mobileMenuOpen = signal(false);

  protected readonly navLinks = signal([
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/signals', label: 'Signals', icon: '⚡' },
    { path: '/mcp', label: 'AI & MCP', icon: '🤖' },
    { path: '/hydration', label: 'Hydration', icon: '💧' },
    { path: '/routing', label: 'Routing', icon: '🧭' },
    { path: '/forms', label: 'Forms', icon: '📝' },
    { path: '/performance', label: 'Performance', icon: '🚀' }
  ]);

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(open => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
