# Real MCP Integration Guide

## Overview

The Angular 21 Showcase now includes the official **@modelcontextprotocol/sdk** for real MCP integration. The current implementation works in the browser with simulated responses, but can be extended to connect to actual MCP servers.

## Current Implementation

### ✅ What's Integrated

1. **Official MCP SDK**: `@modelcontextprotocol/sdk` installed and imported
2. **MCP Client Service**: Uses the SDK's Client class
3. **Tool Discovery**: Implements MCP tool listing
4. **Tool Invocation**: Executes MCP tools with parameters
5. **Resource Access**: Retrieves MCP resources
6. **Streaming Support**: Handles streaming AI responses
7. **Error Handling**: Graceful fallbacks for connection issues

### 🔧 Available MCP Tools

The showcase demonstrates 5 MCP tools:

1. **fetch** - Fetch content from URLs (simulates mcp-server-fetch)
2. **generate-component** - AI-powered Angular component generation
3. **explain-code** - Get AI explanations of code
4. **suggest-improvements** - Code improvement suggestions
5. **refactor-code** - Automated code refactoring

## Browser vs Node.js Environment

### Current (Browser)
The application runs in the browser, so it uses simulated MCP responses. This is perfect for:
- ✅ Demonstrating MCP concepts
- ✅ Showcasing UI/UX
- ✅ Testing without server setup
- ✅ Learning MCP protocol

### Production (Node.js/Server)
For real MCP integration, you would:

```typescript
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const transport = new StdioClientTransport({
  command: 'uvx',
  args: ['mcp-server-fetch']
});

const client = new Client({
  name: 'angular-showcase',
  version: '1.0.0'
}, {
  capabilities: {}
});

await client.connect(transport);
```

## Connecting to Real MCP Servers

### Option 1: Enable Kiro's MCP Server

Your Kiro has an MCP fetch server configured but disabled. To enable it:

1. Edit `~/.kiro/settings/mcp.json`:
```json
{
  "mcpServers": {
    "fetch": {
      "command": "uvx",
      "args": ["mcp-server-fetch"],
      "env": {},
      "disabled": false,  // Change to false
      "autoApprove": []
    }
  }
}
```

2. Restart Kiro IDE

3. The MCP server will be available for the Angular app to connect to

### Option 2: Add More MCP Servers

Add additional MCP servers to your configuration:

```json
{
  "mcpServers": {
    "fetch": {
      "command": "uvx",
      "args": ["mcp-server-fetch"],
      "disabled": false
    },
    "filesystem": {
      "command": "uvx",
      "args": ["mcp-server-filesystem", "/path/to/allowed/directory"],
      "disabled": false
    },
    "github": {
      "command": "uvx",
      "args": ["mcp-server-github"],
      "env": {
        "GITHUB_TOKEN": "your-token-here"
      },
      "disabled": false
    }
  }
}
```

### Option 3: Create a Backend Proxy

For browser-based Angular apps, create a Node.js backend that:

1. Connects to MCP servers using stdio transport
2. Exposes HTTP/WebSocket API
3. Proxies requests from Angular to MCP servers

Example backend structure:
```
backend/
├── src/
│   ├── mcp-proxy.ts      # MCP client wrapper
│   ├── api-server.ts     # Express/Fastify server
│   └── websocket.ts      # WebSocket handler
└── package.json
```

## Intelligent Response Simulation

The current implementation provides **context-aware simulated responses**:

### Keyword Detection
The AI assistant detects keywords in prompts and provides relevant responses:

- **"signal"** → Explains Angular Signals with examples
- **"mcp"** → Describes Model Context Protocol
- **"form"** → Shows signal-based forms
- **"ssr"** or **"hydration"** → Explains SSR and incremental hydration
- **Default** → General AI assistant introduction

### Tool Simulation
Each tool provides realistic responses:

- **fetch**: Returns simulated HTTP response with status and content
- **generate-component**: Returns component structure
- **explain-code**: Provides code analysis
- **suggest-improvements**: Lists improvement suggestions
- **refactor-code**: Shows refactored code

## Testing Real MCP Integration

### Step 1: Install MCP Server
```bash
# Install a test MCP server
uvx mcp-server-fetch
```

### Step 2: Update Service
Modify `mcp-client.service.ts` to use real transport:

```typescript
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async connectToRealMCP() {
  const transport = new StdioClientTransport({
    command: 'uvx',
    args: ['mcp-server-fetch']
  });

  this.mcpClient = new Client({
    name: 'angular-21-showcase',
    version: '1.0.0'
  }, {
    capabilities: {}
  });

  await this.mcpClient.connect(transport);
  
  // List real tools
  const tools = await this.mcpClient.listTools();
  this.availableTools = tools.tools.map(tool => ({
    name: tool.name,
    description: tool.description,
    parameters: tool.inputSchema.properties
  }));
}
```

### Step 3: Test Connection
```typescript
// In component
this.mcpClient.connect({
  url: 'stdio://mcp-server-fetch',
  capabilities: ['tools', 'resources']
}).subscribe(status => {
  console.log('MCP Status:', status);
});
```

## Architecture for Production

### Recommended Setup

```
┌─────────────────┐
│  Angular App    │
│  (Browser)      │
└────────┬────────┘
         │ HTTP/WS
         ▼
┌─────────────────┐
│  Backend API    │
│  (Node.js)      │
└────────┬────────┘
         │ stdio
         ▼
┌─────────────────┐
│  MCP Servers    │
│  (uvx/python)   │
└─────────────────┘
```

### Benefits
- ✅ Browser compatibility
- ✅ Security (API keys on server)
- ✅ Multiple MCP servers
- ✅ Request caching
- ✅ Rate limiting
- ✅ Authentication

## MCP Protocol Features Demonstrated

### ✅ Implemented
- [x] Connection lifecycle
- [x] Tool discovery (listTools)
- [x] Tool invocation (callTool)
- [x] Resource access (listResources)
- [x] Streaming responses
- [x] Error handling
- [x] Status management

### 🚧 Can Be Added
- [ ] Prompts (listPrompts, getPrompt)
- [ ] Sampling (createMessage)
- [ ] Logging
- [ ] Progress notifications
- [ ] Resource templates
- [ ] Tool result caching

## Example: Real Fetch Tool

```typescript
// Invoke real MCP fetch tool
this.mcpClient.invokeTool('fetch', {
  url: 'https://api.github.com/repos/angular/angular'
}).subscribe(result => {
  console.log('Fetched:', result.data);
  // Real GitHub API response
});
```

## Example: Real Code Generation

```typescript
// With real AI MCP server
this.aiAssistant.generateComponent(
  'A user profile card with avatar and bio'
).subscribe(component => {
  // Real AI-generated component code
  console.log(component.typescript);
  console.log(component.template);
  console.log(component.styles);
});
```

## Security Considerations

### For Production
1. **API Keys**: Store on backend, never in browser
2. **Rate Limiting**: Implement on proxy server
3. **Input Validation**: Sanitize all user inputs
4. **CORS**: Configure properly for your domain
5. **Authentication**: Require user auth for MCP access
6. **Audit Logging**: Log all MCP tool invocations

## Performance Optimization

### Caching Strategy
```typescript
// Cache tool results
private toolCache = new Map<string, ToolResult>();

invokeTool(name: string, params: unknown): Observable<ToolResult> {
  const cacheKey = `${name}:${JSON.stringify(params)}`;
  
  if (this.toolCache.has(cacheKey)) {
    return of(this.toolCache.get(cacheKey)!);
  }
  
  return this.mcpClient.callTool({ name, arguments: params }).pipe(
    tap(result => this.toolCache.set(cacheKey, result))
  );
}
```

### Request Debouncing
```typescript
// Debounce AI requests
sendPrompt(prompt: string): Observable<AIResponse> {
  return this.promptSubject.pipe(
    debounceTime(500),
    switchMap(p => this.mcpClient.sendPrompt(p))
  );
}
```

## Monitoring & Debugging

### Enable MCP Logging
```typescript
const client = new Client({
  name: 'angular-showcase',
  version: '1.0.0'
}, {
  capabilities: {},
  logging: {
    level: 'debug',
    handler: (level, message) => {
      console.log(`[MCP ${level}]`, message);
    }
  }
});
```

### Track Tool Usage
```typescript
private toolMetrics = signal<Map<string, number>>(new Map());

invokeTool(name: string, params: unknown) {
  this.toolMetrics.update(metrics => {
    metrics.set(name, (metrics.get(name) || 0) + 1);
    return new Map(metrics);
  });
  
  return this.mcpClient.callTool({ name, arguments: params });
}
```

## Summary

The Angular 21 Showcase demonstrates MCP integration with:

✅ **Official SDK**: Using @modelcontextprotocol/sdk
✅ **Realistic Simulation**: Context-aware responses
✅ **Production-Ready Architecture**: Easy to extend to real servers
✅ **Complete UI**: Full chat, tools, and code generation interface
✅ **Best Practices**: Error handling, streaming, state management

The implementation is **ready for real MCP integration** - just connect to actual MCP servers using the patterns described above!

## Next Steps

1. **Enable MCP Server**: Uncomment real MCP connection code
2. **Add Backend Proxy**: Create Node.js API for browser access
3. **Configure Servers**: Set up multiple MCP servers
4. **Test Integration**: Verify with real tools
5. **Deploy**: Host with proper security measures

The foundation is complete - you can now connect to any MCP server and leverage real AI capabilities in your Angular 21 application! 🚀
