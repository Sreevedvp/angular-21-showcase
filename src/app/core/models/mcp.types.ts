/**
 * Model Context Protocol (MCP) Type Definitions
 * These types define the structure for MCP communication
 */

/**
 * Configuration for connecting to an MCP server
 */
export interface MCPServerConfig {
  url: string;
  apiKey?: string;
  capabilities: string[];
}

/**
 * Status of the MCP connection
 */
export type ConnectionStatus = 
  | 'disconnected' 
  | 'connecting' 
  | 'connected' 
  | 'error' 
  | 'reconnecting';

/**
 * MCP tool definition with parameters
 */
export interface MCPTool {
  name: string;
  description: string;
  parameters: ToolParameter[];
}

/**
 * Parameter definition for an MCP tool
 */
export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'array';
  description: string;
  required: boolean;
  default?: unknown;
}

/**
 * Result from invoking an MCP tool
 */
export interface ToolResult {
  success: boolean;
  data?: unknown;
  error?: string;
}

/**
 * MCP resource definition
 */
export interface MCPResource {
  uri: string;
  mimeType: string;
  content: string;
}

/**
 * Context data to send with AI requests
 */
export interface MCPContext {
  resources?: MCPResource[];
  metadata?: Record<string, unknown>;
}

/**
 * Response from an AI model via MCP
 */
export interface AIResponse {
  content: string;
  model: string;
  usage?: TokenUsage;
  streaming?: boolean;
}

/**
 * Token usage information from AI model
 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/**
 * Chat message for conversation interfaces
 */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

/**
 * Error information for MCP operations
 */
export interface MCPError {
  code: string;
  message: string;
  details?: unknown;
}

/**
 * MCP request payload
 */
export interface MCPRequest {
  method: string;
  params?: Record<string, unknown>;
  context?: MCPContext;
}

/**
 * MCP response payload
 */
export interface MCPResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: MCPError;
}
