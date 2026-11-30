/// <reference types="astro/client" />

declare namespace astroHTML.JSX {
  interface IntrinsicElements {
    [elemName: `md-${string}`]: Record<string, any>;
  }
}
