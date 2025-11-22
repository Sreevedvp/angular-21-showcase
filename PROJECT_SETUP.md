# Angular 21 Showcase - Project Setup

## Project Configuration

This Angular 21 application has been configured with the following features:

### Core Setup
- **Angular Version**: 21.0.0
- **TypeScript Version**: 5.9.3
- **Node Version**: 22.15.0
- **Package Manager**: npm 10.9.2

### Architecture
- ✅ Standalone components (no NgModules)
- ✅ Standalone bootstrap API (`bootstrapApplication`)
- ✅ Functional routing with `withComponentInputBinding()`
- ✅ Signal-based state management

### SSR & Hydration
- ✅ Server-Side Rendering enabled
- ✅ Incremental hydration configured (`withIncrementalHydration()`)
- ✅ Event replay enabled (`withEventReplay()`)
- ✅ Pre-rendering configured

### Dependencies Installed
- `@angular/material` - Material Design components
- `@angular/cdk` - Component Dev Kit
- `fast-check` - Property-based testing library
- `prismjs` - Syntax highlighting for code examples
- `@types/prismjs` - TypeScript types for Prism

### Build Configuration
- esbuild-based build system (Angular 21 default)
- Bundle size budgets configured
- Source maps enabled in development
- Optimization flags for production

### Project Structure
```
angular-21-showcase/
├── src/
│   ├── app/
│   │   ├── app.ts              # Main app component (standalone)
│   │   ├── app.config.ts       # App configuration with providers
│   │   ├── app.routes.ts       # Route definitions
│   │   └── app.config.server.ts # Server-specific config
│   ├── main.ts                 # Client bootstrap
│   ├── main.server.ts          # Server bootstrap
│   └── server.ts               # Express server for SSR
├── angular.json                # Angular CLI configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies
```

## Next Steps

The project is ready for feature implementation. Next tasks:
1. Implement MCP client service
2. Create feature demonstration components
3. Set up routing for all demos
4. Add property-based tests

## Running the Application

```bash
# Development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## Verification

Build completed successfully with:
- Browser bundle: 254.45 kB (70.54 kB gzipped)
- Server bundles generated
- 1 static route pre-rendered
