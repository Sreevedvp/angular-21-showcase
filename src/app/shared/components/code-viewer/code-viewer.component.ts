import { Component, input, effect, signal, ElementRef, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-scss';
import 'prismjs/components/prism-markup';

/**
 * Component for displaying code with syntax highlighting
 * Uses Prism.js for highlighting and supports multiple languages
 */
@Component({
  selector: 'app-code-viewer',
  imports: [CommonModule],
  template: `
    <div class="code-viewer">
      <div class="code-header">
        <span class="language-badge">{{ language() }}</span>
        @if (fileName()) {
          <span class="file-name">{{ fileName() }}</span>
        }
        <button class="copy-button" (click)="copyCode()" [attr.aria-label]="'Copy code'">
          {{ copyButtonText() }}
        </button>
      </div>
      <pre class="code-container"><code #codeElement [class]="'language-' + language()">{{ code() }}</code></pre>
    </div>
  `,
  styles: [`
    .code-viewer {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      overflow: hidden;
      background: #f5f5f5;
      margin: 1rem 0;
    }

    .code-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.75rem 1rem;
      background: #2d2d2d;
      color: #fff;
      border-bottom: 1px solid #404040;
    }

    .language-badge {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      padding: 0.25rem 0.5rem;
      background: #007acc;
      border-radius: 4px;
    }

    .file-name {
      font-size: 0.875rem;
      color: #ccc;
      flex: 1;
    }

    .copy-button {
      padding: 0.25rem 0.75rem;
      background: #404040;
      color: #fff;
      border: 1px solid #606060;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: background 0.2s;
    }

    .copy-button:hover {
      background: #505050;
    }

    .copy-button:active {
      background: #303030;
    }

    .code-container {
      margin: 0;
      padding: 1rem;
      overflow-x: auto;
      background: #1e1e1e;
      color: #d4d4d4;
    }

    .code-container code {
      font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
      font-size: 0.875rem;
      line-height: 1.5;
    }

    /* Prism theme overrides */
    :host ::ng-deep {
      .token.comment,
      .token.prolog,
      .token.doctype,
      .token.cdata {
        color: #6a9955;
      }

      .token.punctuation {
        color: #d4d4d4;
      }

      .token.property,
      .token.tag,
      .token.boolean,
      .token.number,
      .token.constant,
      .token.symbol,
      .token.deleted {
        color: #b5cea8;
      }

      .token.selector,
      .token.attr-name,
      .token.string,
      .token.char,
      .token.builtin,
      .token.inserted {
        color: #ce9178;
      }

      .token.operator,
      .token.entity,
      .token.url,
      .language-css .token.string,
      .style .token.string {
        color: #d4d4d4;
      }

      .token.atrule,
      .token.attr-value,
      .token.keyword {
        color: #c586c0;
      }

      .token.function,
      .token.class-name {
        color: #dcdcaa;
      }

      .token.regex,
      .token.important,
      .token.variable {
        color: #d16969;
      }
    }
  `]
})
export class CodeViewerComponent {
  // Input signals
  readonly code = input.required<string>();
  readonly language = input<string>('typescript');
  readonly fileName = input<string>('');

  // View child for code element
  readonly codeElement = viewChild<ElementRef<HTMLElement>>('codeElement');

  // State signals
  readonly copyButtonText = signal('Copy');

  constructor() {
    // Effect to highlight code when it changes
    effect(() => {
      const codeEl = this.codeElement()?.nativeElement;
      const codeText = this.code();
      const lang = this.language();

      if (codeEl && codeText) {
        // Highlight the code using Prism
        setTimeout(() => {
          Prism.highlightElement(codeEl);
        }, 0);
      }
    });
  }

  /**
   * Copy code to clipboard
   */
  copyCode(): void {
    const codeText = this.code();
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(codeText).then(() => {
        this.copyButtonText.set('Copied!');
        setTimeout(() => {
          this.copyButtonText.set('Copy');
        }, 2000);
      }).catch(err => {
        console.error('Failed to copy code:', err);
        this.fallbackCopy(codeText);
      });
    } else {
      this.fallbackCopy(codeText);
    }
  }

  /**
   * Fallback copy method for browsers without clipboard API
   */
  private fallbackCopy(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
      document.execCommand('copy');
      this.copyButtonText.set('Copied!');
      setTimeout(() => {
        this.copyButtonText.set('Copy');
      }, 2000);
    } catch (err) {
      console.error('Fallback copy failed:', err);
    }
    
    document.body.removeChild(textArea);
  }
}
