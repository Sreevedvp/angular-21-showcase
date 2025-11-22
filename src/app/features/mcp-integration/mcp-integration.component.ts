import { Component, signal, computed, effect, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MCPClientService } from '../../core/services/mcp-client.service';
import { AIAssistantService } from '../../core/services/ai-assistant.service';
import { CodeViewerComponent } from '../../shared/components/code-viewer/code-viewer.component';
import { ChatMessage, MCPTool, ConnectionStatus } from '../../core/models/mcp.types';

/**
 * MCP Integration demonstration component
 * Showcases AI and Model Context Protocol features
 */
@Component({
  selector: 'app-mcp-integration',
  imports: [CommonModule, FormsModule, CodeViewerComponent],
  templateUrl: './mcp-integration.component.html',
  styleUrl: './mcp-integration.component.scss'
})
export class MCPIntegrationComponent {
  private mcpClient = inject(MCPClientService);
  private aiAssistant = inject(AIAssistantService);

  // Signals for reactive state
  readonly connectionStatus = this.mcpClient.connectionStatus;
  readonly availableTools = this.mcpClient.tools;
  readonly chatMessages = signal<ChatMessage[]>([]);
  readonly userInput = signal('');
  readonly isProcessing = signal(false);
  readonly streamingResponse = signal('');
  readonly selectedTool = signal<MCPTool | null>(null);
  readonly activeTab = signal<'chat' | 'tools' | 'code-gen'>('chat');

  // Component generation signals
  readonly componentDescription = signal('');
  readonly generatedComponent = signal<{
    typescript: string;
    template: string;
    styles: string;
  } | null>(null);

  // Computed signals
  readonly isConnected = computed(() => this.connectionStatus() === 'connected');
  readonly canSendMessage = computed(() => 
    this.isConnected() && this.userInput().trim().length > 0 && !this.isProcessing()
  );
  readonly hasMessages = computed(() => this.chatMessages().length > 0);

  // Connection status display
  readonly statusDisplay = computed(() => {
    const status = this.connectionStatus();
    const statusMap: Record<ConnectionStatus, { text: string; class: string; icon: string }> = {
      'disconnected': { text: 'Disconnected', class: 'status-disconnected', icon: '⭕' },
      'connecting': { text: 'Connecting...', class: 'status-connecting', icon: '🔄' },
      'connected': { text: 'Connected', class: 'status-connected', icon: '✅' },
      'error': { text: 'Connection Error', class: 'status-error', icon: '❌' },
      'reconnecting': { text: 'Reconnecting...', class: 'status-reconnecting', icon: '🔄' }
    };
    return statusMap[status];
  });

  constructor() {
    // Auto-scroll effect for chat messages
    effect(() => {
      if (this.chatMessages().length > 0) {
        setTimeout(() => this.scrollToBottom(), 100);
      }
    });

    // Add welcome message
    this.addSystemMessage('Welcome to the MCP Integration Demo! Connect to an MCP server to start using AI features.');
  }

  /**
   * Connect to MCP server
   */
  connectToMCP(): void {
    this.mcpClient.connect({
      url: 'wss://mcp-demo-server.example.com',
      capabilities: ['chat', 'code-generation', 'tools']
    }).subscribe({
      next: (status) => {
        if (status === 'connected') {
          this.addSystemMessage('Successfully connected to MCP server! You can now chat with AI or use available tools.');
        }
      },
      error: (error) => {
        this.addSystemMessage(`Connection failed: ${error.message}. Using simulated responses for demo.`);
      }
    });
  }

  /**
   * Disconnect from MCP server
   */
  disconnectFromMCP(): void {
    this.mcpClient.disconnect();
    this.addSystemMessage('Disconnected from MCP server.');
  }

  /**
   * Send a chat message
   */
  sendMessage(): void {
    if (!this.canSendMessage()) return;

    const messageText = this.userInput().trim();
    this.userInput.set('');

    // Add user message
    this.addMessage({
      id: this.generateId(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    });

    this.isProcessing.set(true);

    // Send to AI via MCP
    this.mcpClient.sendPrompt(messageText).subscribe({
      next: (response) => {
        this.addMessage({
          id: this.generateId(),
          role: 'assistant',
          content: response.content,
          timestamp: new Date()
        });
        this.isProcessing.set(false);
      },
      error: (error) => {
        this.addMessage({
          id: this.generateId(),
          role: 'assistant',
          content: `Error: ${error.message}`,
          timestamp: new Date()
        });
        this.isProcessing.set(false);
      }
    });
  }

  /**
   * Send a streaming message
   */
  sendStreamingMessage(): void {
    if (!this.canSendMessage()) return;

    const messageText = this.userInput().trim();
    this.userInput.set('');

    // Add user message
    this.addMessage({
      id: this.generateId(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    });

    this.isProcessing.set(true);
    this.streamingResponse.set('');

    const assistantMessageId = this.generateId();
    
    // Add placeholder for streaming response
    this.addMessage({
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date()
    });

    // Stream the response
    this.aiAssistant.streamResponse(messageText).subscribe({
      next: (chunk) => {
        this.streamingResponse.update(current => current + chunk);
        this.updateMessage(assistantMessageId, this.streamingResponse());
      },
      complete: () => {
        this.isProcessing.set(false);
        this.streamingResponse.set('');
      },
      error: (error) => {
        this.updateMessage(assistantMessageId, `Error: ${error.message}`);
        this.isProcessing.set(false);
      }
    });
  }

  /**
   * Invoke an MCP tool
   */
  invokeTool(tool: MCPTool): void {
    this.selectedTool.set(tool);
    this.addSystemMessage(`Invoking tool: ${tool.name}...`);

    // Create sample parameters based on tool
    const params = this.createSampleParams(tool);

    this.mcpClient.invokeTool(tool.name, params).subscribe({
      next: (result) => {
        if (result.success) {
          this.addSystemMessage(`Tool "${tool.name}" executed successfully!`);
          this.addMessage({
            id: this.generateId(),
            role: 'assistant',
            content: JSON.stringify(result.data, null, 2),
            timestamp: new Date()
          });
        } else {
          this.addSystemMessage(`Tool execution failed: ${result.error}`);
        }
        this.selectedTool.set(null);
      },
      error: (error) => {
        this.addSystemMessage(`Tool error: ${error.message}`);
        this.selectedTool.set(null);
      }
    });
  }

  /**
   * Generate a component using AI
   */
  generateComponent(): void {
    const description = this.componentDescription().trim();
    if (!description) return;

    this.isProcessing.set(true);
    this.generatedComponent.set(null);

    this.aiAssistant.generateComponent(description).subscribe({
      next: (component) => {
        this.generatedComponent.set(component);
        this.isProcessing.set(false);
        this.addSystemMessage(`Component "${component.fileName}" generated successfully!`);
      },
      error: (error) => {
        this.addSystemMessage(`Component generation failed: ${error.message}`);
        this.isProcessing.set(false);
      }
    });
  }

  /**
   * Clear chat history
   */
  clearChat(): void {
    this.chatMessages.set([]);
    this.addSystemMessage('Chat cleared. Start a new conversation!');
  }

  /**
   * Switch active tab
   */
  switchTab(tab: 'chat' | 'tools' | 'code-gen'): void {
    this.activeTab.set(tab);
  }

  /**
   * Handle Enter key in input
   */
  handleKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  // Private helper methods

  private addMessage(message: ChatMessage): void {
    this.chatMessages.update(messages => [...messages, message]);
  }

  private updateMessage(id: string, content: string): void {
    this.chatMessages.update(messages =>
      messages.map(msg => msg.id === id ? { ...msg, content } : msg)
    );
  }

  private addSystemMessage(content: string): void {
    this.addMessage({
      id: this.generateId(),
      role: 'system',
      content,
      timestamp: new Date()
    });
  }

  private generateId(): string {
    return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private scrollToBottom(): void {
    const chatContainer = document.querySelector('.chat-messages');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }

  private createSampleParams(tool: MCPTool): Record<string, unknown> {
    const params: Record<string, unknown> = {};
    
    tool.parameters.forEach(param => {
      if (param.name === 'description') {
        params[param.name] = 'A simple counter component';
      } else if (param.name === 'code') {
        params[param.name] = 'const x = 10;';
      } else if (param.default !== undefined) {
        params[param.name] = param.default;
      }
    });

    return params;
  }
}
