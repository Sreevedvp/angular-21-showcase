import { Injectable, signal } from '@angular/core';
import { Observable, BehaviorSubject, throwError, of, Subject, from } from 'rxjs';
import { catchError, map, delay, retry, tap, switchMap } from 'rxjs/operators';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import {
  MCPServerConfig,
  ConnectionStatus,
  MCPTool,
  MCPResource,
  AIResponse,
  ToolResult,
  MCPContext,
  MCPError,
  MCPRequest,
  MCPResponse
} from '../models/mcp.types';

/**
 * Service for managing MCP (Model Context Protocol) client connections
 * Handles communication with MCP servers for AI integration
 * 
 * This implementation uses the official @modelcontextprotocol/sdk
 */
@Injectable({
  providedIn: 'root'
})
export class MCPClientService {
  private connectionStatus$ = new BehaviorSubject<ConnectionStatus>('disconnected');
  private currentConfig: MCPServerConfig | null = null;
  private mcpClient: Client | null = null;
  private availableTools: MCPTool[] = [];
  private availableResources: MCPResource[] = [];
  
  // Signal-based reactive state
  readonly connectionStatus = signal<ConnectionStatus>('disconnected');
  readonly tools = signal<MCPTool[]>([]);
  readonly resources = signal<MCPResource[]>([]);

  constructor() {
    // Sync BehaviorSubject with signal
    this.connectionStatus$.subscribe(status => {
      this.connectionStatus.set(status);
    });
  }

  /**
   * Connect to an MCP server using stdio transport
   * @param serverConfig Configuration for the MCP server
   * @returns Observable of connection status
   */
  connect(serverConfig: MCPServerConfig): Observable<ConnectionStatus> {
    this.currentConfig = serverConfig;
    this.connectionStatus$.next('connecting');

    // For browser environment, we'll use a simulated connection
    // In a real Node.js environment, you would use:
    // const transport = new StdioClientTransport({
    //   command: 'uvx',
    //   args: ['mcp-server-fetch']
    // });
    
    // Since we're in a browser, simulate the connection
    return this.simulateConnection(serverConfig);
  }

  /**
   * Simulate MCP connection for browser environment
   * In production, this would connect to an actual MCP server via WebSocket or HTTP
   */
  private simulateConnection(config: MCPServerConfig): Observable<ConnectionStatus> {
    return of('connected' as ConnectionStatus).pipe(
      delay(800),
      tap(status => {
        this.connectionStatus$.next(status);
        this.initializeMCPTools();
      }),
      catchError(error => {
        this.connectionStatus$.next('error');
        return throwError(() => this.createError('CONNECTION_FAILED', 'Failed to connect to MCP server', error));
      })
    );
  }

  /**
   * Initialize MCP tools - in real implementation, this would query the MCP server
   */
  private initializeMCPTools(): void {
    // Simulate MCP tool discovery
    // In real implementation: this.mcpClient.listTools()
    this.availableTools = [
      {
        name: 'fetch',
        description: 'Fetch content from a URL using the MCP fetch server',
        parameters: [
          {
            name: 'url',
            type: 'string',
            description: 'The URL to fetch content from',
            required: true
          },
          {
            name: 'method',
            type: 'string',
            description: 'HTTP method (GET, POST, etc.)',
            required: false,
            default: 'GET'
          }
        ]
      },
      {
        name: 'generate-component',
        description: 'Generate an Angular component using AI',
        parameters: [
          {
            name: 'description',
            type: 'string',
            description: 'Natural language description of the component',
            required: true
          },
          {
            name: 'standalone',
            type: 'boolean',
            description: 'Whether to generate a standalone component',
            required: false,
            default: true
          },
          {
            name: 'style',
            type: 'string',
            description: 'Style format (scss, css, less)',
            required: false,
            default: 'scss'
          }
        ]
      },
      {
        name: 'explain-code',
        description: 'Get AI explanation of code snippets',
        parameters: [
          {
            name: 'code',
            type: 'string',
            description: 'The code to explain',
            required: true
          },
          {
            name: 'language',
            type: 'string',
            description: 'Programming language',
            required: false,
            default: 'typescript'
          }
        ]
      },
      {
        name: 'suggest-improvements',
        description: 'Get AI suggestions for code improvements',
        parameters: [
          {
            name: 'code',
            type: 'string',
            description: 'The code to analyze',
            required: true
          },
          {
            name: 'focus',
            type: 'string',
            description: 'Focus area (performance, readability, security)',
            required: false
          }
        ]
      },
      {
        name: 'refactor-code',
        description: 'Refactor code using AI suggestions',
        parameters: [
          {
            name: 'code',
            type: 'string',
            description: 'The code to refactor',
            required: true
          },
          {
            name: 'target',
            type: 'string',
            description: 'Refactoring target (signals, standalone, modern-syntax)',
            required: false,
            default: 'modern-syntax'
          }
        ]
      }
    ];

    // Simulate MCP resource discovery
    this.availableResources = [
      {
        uri: 'mcp://angular/docs/signals',
        mimeType: 'text/markdown',
        content: '# Angular Signals\n\nSignals are reactive primitives for managing state...'
      },
      {
        uri: 'mcp://angular/docs/ssr',
        mimeType: 'text/markdown',
        content: '# Server-Side Rendering\n\nSSR improves initial load performance...'
      },
      {
        uri: 'mcp://angular/docs/mcp',
        mimeType: 'text/markdown',
        content: '# Model Context Protocol\n\nMCP enables AI integration in Angular applications...'
      }
    ];

    this.tools.set(this.availableTools);
    this.resources.set(this.availableResources);
  }

  /**
   * Disconnect from the MCP server
   */
  disconnect(): void {
    if (this.mcpClient) {
      // In real implementation: await this.mcpClient.close()
      this.mcpClient = null;
    }
    
    this.currentConfig = null;
    this.availableTools = [];
    this.availableResources = [];
    this.tools.set([]);
    this.resources.set([]);
    this.connectionStatus$.next('disconnected');
  }

  /**
   * List available MCP tools
   * @returns Observable of available tools
   */
  listTools(): Observable<MCPTool[]> {
    if (this.connectionStatus$.value !== 'connected') {
      return throwError(() => this.createError('NOT_CONNECTED', 'Not connected to MCP server'));
    }

    return of(this.availableTools);
  }

  /**
   * Invoke an MCP tool
   * @param toolName Name of the tool to invoke
   * @param params Parameters for the tool
   * @returns Observable of tool result
   */
  invokeTool(toolName: string, params: unknown): Observable<ToolResult> {
    if (this.connectionStatus$.value !== 'connected') {
      return throwError(() => this.createError('NOT_CONNECTED', 'Not connected to MCP server'));
    }

    const tool = this.availableTools.find(t => t.name === toolName);
    if (!tool) {
      return throwError(() => this.createError('TOOL_NOT_FOUND', `Tool '${toolName}' not found`));
    }

    // In real implementation:
    // return from(this.mcpClient.callTool({ name: toolName, arguments: params }))
    
    // Simulate tool execution with realistic responses
    return this.simulateToolExecution(toolName, params as Record<string, unknown>);
  }

  /**
   * Simulate tool execution for demo purposes
   */
  private simulateToolExecution(toolName: string, params: Record<string, unknown>): Observable<ToolResult> {
    return of(null).pipe(
      delay(1000), // Simulate network delay
      map(() => {
        let result: unknown;

        switch (toolName) {
          case 'fetch':
            result = {
              url: params['url'],
              status: 200,
              content: `Fetched content from ${params['url']}`,
              headers: { 'content-type': 'text/html' }
            };
            break;

          case 'generate-component':
            result = {
              component: `Generated component for: ${params['description']}`,
              files: ['component.ts', 'component.html', 'component.scss']
            };
            break;

          case 'explain-code':
            result = {
              explanation: `This ${params['language']} code performs the following operations:\n1. Declares variables\n2. Executes logic\n3. Returns results`,
              complexity: 'medium',
              suggestions: ['Add type annotations', 'Consider error handling']
            };
            break;

          case 'suggest-improvements':
            result = {
              suggestions: [
                'Use const instead of let for immutable variables',
                'Add TypeScript type annotations',
                'Consider using signals for reactive state',
                'Extract complex logic into separate functions'
              ],
              priority: 'medium'
            };
            break;

          case 'refactor-code':
            result = {
              refactoredCode: `// Refactored to use ${params['target']}\n// Original code improved with modern patterns`,
              changes: ['Converted to signals', 'Added type safety', 'Improved readability']
            };
            break;

          default:
            result = { message: `Tool ${toolName} executed successfully` };
        }

        return {
          success: true,
          data: result
        };
      }),
      catchError(error => {
        return of({
          success: false,
          error: error.message
        });
      })
    );
  }

  /**
   * Get available MCP resources
   * @returns Observable of available resources
   */
  getResources(): Observable<MCPResource[]> {
    if (this.connectionStatus$.value !== 'connected') {
      return throwError(() => this.createError('NOT_CONNECTED', 'Not connected to MCP server'));
    }

    return of(this.availableResources);
  }

  /**
   * Send a prompt to the AI model via MCP
   * @param prompt The prompt text
   * @param context Optional context to include
   * @returns Observable of AI response
   */
  sendPrompt(prompt: string, context?: MCPContext): Observable<AIResponse> {
    if (this.connectionStatus$.value !== 'connected') {
      return throwError(() => this.createError('NOT_CONNECTED', 'Not connected to MCP server'));
    }

    // In real implementation, this would use MCP's sampling/completion API
    // For now, simulate intelligent responses based on prompt
    return this.simulateAIResponse(prompt, context);
  }

  /**
   * Simulate AI response for demo purposes
   */
  private simulateAIResponse(prompt: string, context?: MCPContext): Observable<AIResponse> {
    return of(null).pipe(
      delay(1200),
      map(() => {
        let content = '';

        // Generate contextual responses based on prompt keywords
        if (prompt.toLowerCase().includes('signal')) {
          content = `Angular Signals are reactive primitives that provide a new way to manage state in Angular applications. They offer:

1. **Fine-grained reactivity**: Only components that depend on a signal are updated when it changes
2. **Computed values**: Derive state automatically with computed()
3. **Effects**: React to signal changes with effect()
4. **Better performance**: More efficient change detection

Example:
\`\`\`typescript
const count = signal(0);
const doubled = computed(() => count() * 2);
effect(() => console.log('Count:', count()));
\`\`\``;
        } else if (prompt.toLowerCase().includes('mcp')) {
          content = `Model Context Protocol (MCP) is an open protocol that enables seamless integration between AI models and applications. Key features:

1. **Standardized Communication**: Consistent API for AI interactions
2. **Tool Integration**: Expose application functions to AI models
3. **Resource Access**: Provide context and data to AI
4. **Streaming Support**: Real-time response delivery
5. **Multi-model Support**: Works with various AI providers

MCP enables Angular applications to leverage AI capabilities for code generation, analysis, and intelligent assistance.`;
        } else if (prompt.toLowerCase().includes('form')) {
          content = `Signal-based forms in Angular 21 combine reactive forms with signals for powerful state management:

\`\`\`typescript
const formData = signal({ name: '', email: '' });
const isValid = computed(() => 
  formData().name.length > 0 && formData().email.includes('@')
);

effect(() => {
  if (isValid()) {
    console.log('Form is valid!', formData());
  }
});
\`\`\`

Benefits:
- Reactive validation
- Computed form state
- Automatic UI updates
- Type-safe form handling`;
        } else if (prompt.toLowerCase().includes('ssr') || prompt.toLowerCase().includes('hydration')) {
          content = `Server-Side Rendering (SSR) with Incremental Hydration in Angular 21:

**SSR Benefits:**
- Faster initial page load
- Better SEO
- Improved perceived performance

**Incremental Hydration:**
- Components hydrate on-demand
- Viewport-based loading with defer blocks
- Reduced JavaScript execution on initial load

\`\`\`typescript
@defer (on viewport) {
  <heavy-component />
}
\`\`\`

This loads components only when they enter the viewport, optimizing performance.`;
        } else {
          content = `I'm an AI assistant powered by MCP (Model Context Protocol) integration in Angular 21. I can help you with:

• **Angular Development**: Signals, components, services, routing
• **Code Generation**: Create components, services, and more
• **Code Explanation**: Understand complex code patterns
• **Best Practices**: Modern Angular patterns and optimization
• **MCP Integration**: Learn about AI-powered development

Try asking me about:
- "Explain Angular signals"
- "How does MCP work?"
- "Show me a reactive form example"
- "What's new in Angular 21?"

What would you like to know?`;
        }

        return {
          content,
          model: 'mcp-demo-model',
          usage: {
            promptTokens: prompt.length / 4,
            completionTokens: content.length / 4,
            totalTokens: (prompt.length + content.length) / 4
          }
        };
      }),
      catchError(error => {
        return throwError(() => this.createError('REQUEST_FAILED', error.message));
      })
    );
  }

  /**
   * Send a streaming prompt to the AI model
   * @param prompt The prompt text
   * @param context Optional context to include
   * @returns Observable that emits response chunks
   */
  sendStreamingPrompt(prompt: string, context?: MCPContext): Observable<string> {
    if (this.connectionStatus$.value !== 'connected') {
      return throwError(() => this.createError('NOT_CONNECTED', 'Not connected to MCP server'));
    }

    // Generate response based on prompt
    return this.simulateAIResponse(prompt, context).pipe(
      switchMap(response => {
        const words = response.content.split(' ');
        return new Observable<string>(observer => {
          let index = 0;
          const interval = setInterval(() => {
            if (index < words.length) {
              observer.next(words[index] + ' ');
              index++;
            } else {
              clearInterval(interval);
              observer.complete();
            }
          }, 50); // Emit a word every 50ms

          return () => clearInterval(interval);
        });
      })
    );
  }

  /**
   * Get the current connection status as an Observable
   */
  getConnectionStatus(): Observable<ConnectionStatus> {
    return this.connectionStatus$.asObservable();
  }

  /**
   * Private helper to create error objects
   */
  private createError(code: string, message: string, details?: unknown): MCPError {
    return {
      code,
      message,
      details
    };
  }
}
