import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

/**
 * Feature category type
 */
export type FeatureCategory = 
  | 'signals' 
  | 'mcp' 
  | 'hydration' 
  | 'routing' 
  | 'forms' 
  | 'performance';

/**
 * Feature demo interface
 */
export interface FeatureDemo {
  id: string;
  title: string;
  description: string;
  route: string;
  category: FeatureCategory;
  icon?: string;
}

/**
 * Card component for displaying feature demonstrations
 * Provides navigation to feature demo pages
 */
@Component({
  selector: 'app-feature-card',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="feature-card" [class.clickable]="!!feature().route">
      <a [routerLink]="feature().route" class="card-link">
        <div class="card-header">
          @if (feature().icon) {
            <span class="icon">{{ feature().icon }}</span>
          }
          <span class="category-badge" [attr.data-category]="feature().category">
            {{ feature().category }}
          </span>
        </div>
        
        <div class="card-content">
          <h3 class="card-title">{{ feature().title }}</h3>
          <p class="card-description">{{ feature().description }}</p>
        </div>
        
        <div class="card-footer">
          <span class="explore-link">
            Explore →
          </span>
        </div>
      </a>
    </div>
  `,
  styles: [`
    .feature-card {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.3s ease;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .feature-card.clickable:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
      border-color: #007acc;
    }

    .card-link {
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      height: 100%;
      padding: 1.5rem;
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .icon {
      font-size: 2rem;
    }

    .category-badge {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      background: #f0f0f0;
      color: #666;
    }

    .category-badge[data-category="signals"] {
      background: #e3f2fd;
      color: #1976d2;
    }

    .category-badge[data-category="mcp"] {
      background: #f3e5f5;
      color: #7b1fa2;
    }

    .category-badge[data-category="hydration"] {
      background: #e8f5e9;
      color: #388e3c;
    }

    .category-badge[data-category="routing"] {
      background: #fff3e0;
      color: #f57c00;
    }

    .category-badge[data-category="forms"] {
      background: #fce4ec;
      color: #c2185b;
    }

    .category-badge[data-category="performance"] {
      background: #e0f2f1;
      color: #00796b;
    }

    .card-content {
      flex: 1;
    }

    .card-title {
      font-size: 1.25rem;
      font-weight: 600;
      margin: 0 0 0.75rem 0;
      color: #1a1a1a;
    }

    .card-description {
      font-size: 0.9375rem;
      line-height: 1.6;
      color: #666;
      margin: 0;
    }

    .card-footer {
      margin-top: 1.5rem;
      padding-top: 1rem;
      border-top: 1px solid #f0f0f0;
    }

    .explore-link {
      font-size: 0.875rem;
      font-weight: 600;
      color: #007acc;
      transition: color 0.2s;
    }

    .feature-card:hover .explore-link {
      color: #005a9e;
    }

    @media (max-width: 768px) {
      .card-link {
        padding: 1rem;
      }

      .card-title {
        font-size: 1.125rem;
      }

      .card-description {
        font-size: 0.875rem;
      }
    }
  `]
})
export class FeatureCardComponent {
  // Input signal for feature data
  readonly feature = input.required<FeatureDemo>();

  // Output event for card click (optional, since we use routerLink)
  readonly cardClick = output<FeatureDemo>();

  /**
   * Handle card click event
   */
  onCardClick(): void {
    this.cardClick.emit(this.feature());
  }
}
