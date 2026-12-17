/// <reference types="vite/client" />
import 'react';

declare global {
  interface ImportMetaEnv {
    readonly VITE_API_URL?: string;
  }
}

// Allow CSS custom properties such as { '--i': 2 } in style objects.
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
