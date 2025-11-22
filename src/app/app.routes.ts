import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'signals',
    loadComponent: () => import('./features/signals-demo/signals-demo.component').then(m => m.SignalsDemoComponent)
  },
  {
    path: 'mcp',
    loadComponent: () => import('./features/mcp-integration/mcp-integration.component').then(m => m.MCPIntegrationComponent)
  },
  {
    path: 'hydration',
    loadComponent: () => import('./features/hydration-demo/hydration-demo.component').then(m => m.HydrationDemoComponent)
  },
  {
    path: 'routing',
    loadComponent: () => import('./features/routing-demo/routing-demo.component').then(m => m.RoutingDemoComponent)
  },
  {
    path: 'forms',
    loadComponent: () => import('./features/forms-demo/forms-demo.component').then(m => m.FormsDemoComponent)
  },
  {
    path: 'performance',
    loadComponent: () => import('./features/performance-demo/performance-demo.component').then(m => m.PerformanceDemoComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
