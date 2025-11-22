import { Injectable, inject } from '@angular/core';
import { Observable, map, catchError, of } from 'rxjs';
import { MCPClientService } from './mcp-client.service';
import { MCPContext } from '../models/mcp.types';

/**
 * Code context for AI suggestions
 */
export interface CodeContext {
  code: string;
  language: string;
  cursorPosition?: number;
  fileName?: string;
}

/**
 * Generated component code structure
 */
export interface ComponentCode {
  typescript: string;
  template: string;
  styles: string;
  fileName: string;
}

/**
 * Code suggestion from AI
 */
export interface CodeSuggestion {
  code: string;
  description: string;
  confidence: number;
}

/**
 * High-level AI assistant service that provides developer-focused features
 * Built on top of MCPClientService
 */
@Injectable({
  providedIn: 'root'
})
export class AIAssistantService {
  private mcpClient = inject(MCPClientService);

  /**
   * Generate an Angular component from a description
   * @param description Natural language description of the component
   * @returns Observable of generated component code
   */
  generateComponent(description: string): Observable<ComponentCode> {
    return this.mcpClient.invokeTool('generate-component', { 
      description,
      standalone: true 
    }).pipe(
      map(result => {
        if (!result.success) {
          throw new Error(result.error || 'Failed to generate component');
        }

        // Parse the result into component structure
        // In a real implementation, the MCP server would return structured data
        return this.parseComponentCode(description, result.data);
      }),
      catchError(error => {
        console.error('Component generation failed:', error);
        return of(this.getDefaultComponent(description));
      })
    );
  }

  /**
   * Get code suggestions based on current context
   * @param context Current code context
   * @returns Observable of code suggestions
   */
  suggestCode(context: CodeContext): Observable<CodeSuggestion[]> {
    const prompt = this.buildSuggestionPrompt(context);
    const mcpContext: MCPContext = {
      resources: [
        {
          uri: `file://${context.fileName || 'untitled.ts'}`,
          mimeType: 'text/plain',
          content: context.code
        }
      ],
      metadata: {
        language: context.language,
        cursorPosition: context.cursorPosition
      }
    };

    return this.mcpClient.sendPrompt(prompt, mcpContext).pipe(
      map(response => this.parseSuggestions(response.content)),
      catchError(error => {
        console.error('Code suggestion failed:', error);
        return of([]);
      })
    );
  }

  /**
   * Explain a code snippet using AI
   * @param code The code to explain
   * @returns Observable of explanation text
   */
  explainCode(code: string): Observable<string> {
    return this.mcpClient.invokeTool('explain-code', { 
      code,
      language: 'typescript' 
    }).pipe(
      map(result => {
        if (!result.success) {
          throw new Error(result.error || 'Failed to explain code');
        }
        return this.extractExplanation(result.data);
      }),
      catchError(error => {
        console.error('Code explanation failed:', error);
        return of('Unable to generate explanation at this time.');
      })
    );
  }

  /**
   * Stream AI response for real-time display
   * @param prompt The prompt to send
   * @returns Observable that emits response chunks
   */
  streamResponse(prompt: string): Observable<string> {
    return this.mcpClient.sendStreamingPrompt(prompt);
  }

  /**
   * Get code improvement suggestions
   * @param code The code to analyze
   * @returns Observable of improvement suggestions
   */
  suggestImprovements(code: string): Observable<string[]> {
    return this.mcpClient.invokeTool('suggest-improvements', { code }).pipe(
      map(result => {
        if (!result.success) {
          throw new Error(result.error || 'Failed to get suggestions');
        }
        return this.parseImprovements(result.data);
      }),
      catchError(error => {
        console.error('Improvement suggestions failed:', error);
        return of([]);
      })
    );
  }

  /**
   * Private helper to parse component code from MCP response
   */
  private parseComponentCode(description: string, data: unknown): ComponentCode {
    // In a real implementation, parse the structured response from MCP
    // For now, generate a simple example component
    const componentName = this.generateComponentName(description);
    
    return {
      typescript: `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-${componentName}',
  imports: [],
  templateUrl: './${componentName}.component.html',
  styleUrl: './${componentName}.component.scss'
})
export class ${this.toPascalCase(componentName)}Component {
  // Component logic based on: ${description}
  readonly data = signal<string>('Hello from ${componentName}');
}`,
      template: `<div class="${componentName}">
  <h2>{{ data() }}</h2>
  <p>${description}</p>
</div>`,
      styles: `.${componentName} {
  padding: 1rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}`,
      fileName: `${componentName}.component.ts`
    };
  }

  /**
   * Private helper to build suggestion prompt
   */
  private buildSuggestionPrompt(context: CodeContext): string {
    return `Suggest code completions for the following ${context.language} code:\n\n${context.code}`;
  }

  /**
   * Private helper to parse suggestions from AI response
   */
  private parseSuggestions(content: string): CodeSuggestion[] {
    // Simple parsing - in real implementation, would parse structured response
    return [
      {
        code: content.substring(0, 100),
        description: 'AI-generated suggestion',
        confidence: 0.85
      }
    ];
  }

  /**
   * Private helper to extract explanation from tool result
   */
  private extractExplanation(data: unknown): string {
    if (typeof data === 'string') {
      return data;
    }
    if (data && typeof data === 'object' && 'explanation' in data) {
      return String(data.explanation);
    }
    return 'This code performs various operations.';
  }

  /**
   * Private helper to parse improvement suggestions
   */
  private parseImprovements(data: unknown): string[] {
    if (Array.isArray(data)) {
      return data.map(item => String(item));
    }
    return ['Consider adding type annotations', 'Use const instead of let where possible'];
  }

  /**
   * Private helper to generate component name from description
   */
  private generateComponentName(description: string): string {
    return description
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .slice(0, 3)
      .join('-');
  }

  /**
   * Private helper to convert kebab-case to PascalCase
   */
  private toPascalCase(str: string): string {
    return str
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('');
  }

  /**
   * Private helper to get default component when generation fails
   */
  private getDefaultComponent(description: string): ComponentCode {
    const componentName = this.generateComponentName(description);
    return {
      typescript: `import { Component } from '@angular/core';\n\n@Component({\n  selector: 'app-${componentName}',\n  template: '<p>${componentName} works!</p>'\n})\nexport class ${this.toPascalCase(componentName)}Component {}`,
      template: `<p>${componentName} works!</p>`,
      styles: '',
      fileName: `${componentName}.component.ts`
    };
  }
}
