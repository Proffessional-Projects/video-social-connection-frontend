# Interactive Loader Module

Lightweight, engaging loader for long operations (especially >1 minute). Uses **ldrs** (~5KB) with 5 animation variants and auto-rotating messages.

## Module structure

```
src/module/loader/
├── components/
│   └── InteractiveLoader.tsx   # Main loader UI
├── LoaderContext.tsx           # Provider + useLoader
├── hooks.ts                    # useInteractiveLoader
├── index.ts                    # Public exports
└── README.md                   # This file
```

## Setup

1. **Wrap app** in `main.tsx`:

```tsx
import { LoaderProvider } from '@/module/loader'
;<LoaderProvider>
  <Toaster />
  <App />
</LoaderProvider>
```

2. **Use in any component**:

```tsx
import { useLoader } from '@/module/loader'

const { showLoader, hideLoader } = useLoader()

showLoader({ message: 'Processing...', variant: 'infinity' })
// ... await operation ...
hideLoader()
```

## API

### `useLoader()`

From context. Returns:

- `isLoading: boolean`
- `showLoader(options?)`
- `hideLoader()`

Options: `{ message?, variant?, minDisplayTime? }`

### `useInteractiveLoader(defaultOptions?)`

Standalone hook (e.g. for a single page). Same options and return shape as above, plus `loaderOptions`.

### `<InteractiveLoader />`

Props: `isLoading`, `message?`, `variant?`, `size?`, `showProgressMessages?`, `className?`

## Variants

| Variant     | Use case            |
| ----------- | ------------------- |
| `ring`      | General purpose     |
| `bouncy`    | Fun / creative      |
| `infinity`  | Long waits (>1 min) |
| `dotStream` | Uploads / data      |
| `zoomies`   | Quick operations    |

## Dependency

```bash
npm install ldrs
```

## Best practices

- Use `try/finally` so `hideLoader()` always runs.
- Use `minDisplayTime: 500` for quick ops to avoid loader flash.
- Use `variant: 'infinity'` for operations that can take >1 minute.
