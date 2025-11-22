import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FeatureCardComponent, type FeatureDemo } from '../../shared/components/feature-card/feature-card.component';

/**
 * Landing page component showcasing all Angular 21 features
 */
@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, FeatureCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  // Signal for feature demos
  readonly features = signal<FeatureDemo[]>([
    {
      id: 'signals',
      title: 'Signal-Based Reactivity',
      description: 'Explore Angular 21\'s powerful signal-based state management with reactive primitives, computed values, and effects.',
      route: '/signals',
      category: 'signals',
      icon: '⚡'
    },
    {
      id: 'mcp',
      title: 'AI & MCP Integration',
      description: 'Experience Model Context Protocol integration with AI-powered code generation, intelligent suggestions, and real-time assistance.',
      route: '/mcp',
      category: 'mcp',
      icon: '🤖'
    },
    {
      id: 'hydration',
      title: 'Incremental Hydration',
      description: 'See server-side rendering with incremental hydration in action, featuring defer blocks and viewport-based loading.',
      route: '/hydration',
      category: 'hydration',
      icon: '💧'
    },
    {
      id: 'routing',
      title: 'Advanced Routing',
      description: 'Discover functional guards, resolvers, route-level code splitting, and component input binding for modern navigation.',
      route: '/routing',
      category: 'routing',
      icon: '🧭'
    },
    {
      id: 'forms',
      title: 'Signal-Based Forms',
      description: 'Build reactive forms with signals, featuring real-time validation, computed form state, and signal effects.',
      route: '/forms',
      category: 'forms',
      icon: '📝'
    },
    {
      id: 'performance',
      title: 'Performance Optimizations',
      description: 'Learn about bundle optimization, NgOptimizedImage, OnPush change detection, and tree-shaking strategies.',
      route: '/performance',
      category: 'performance',
      icon: '🚀'
    }
  ]);

  // Signal for Angular 21 highlights
  readonly highlights = signal([
    {
      title: 'Standalone Architecture',
      description: 'No more NgModules - build with standalone components',
      icon: '🏗️'
    },
    {
      title: 'TypeScript 5.7+',
      description: 'Latest TypeScript features and improved type safety',
      icon: '📘'
    },
    {
      title: 'esbuild',
      description: 'Lightning-fast builds with esbuild integration',
      icon: '⚡'
    },
    {
      title: 'Enhanced DevTools',
      description: 'Signal inspection and improved debugging experience',
      icon: '🔧'
    }
  ]);

  // Signal for stats
  readonly stats = signal([
    { value: '21', label: 'Angular Version' },
    { value: '6', label: 'Feature Demos' },
    { value: '100%', label: 'Standalone' },
    { value: 'SSR', label: 'Enabled' }
  ]);
}
