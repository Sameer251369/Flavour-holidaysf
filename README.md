# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Meta Pixel lead events

The site sends the standard `Contact` event and a custom `WhatsAppClick` event when a visitor opens WhatsApp from the header, a blog note, or a tour detail. Inquiry form submissions send `Lead`, and opening tour details sends `ViewContent`.

Set `VITE_META_WHATSAPP_EVENT_NAME` at build time to rename the custom WhatsApp event. It defaults to `WhatsAppClick`. In Meta Events Manager, create a custom conversion from that event, or optimize an ad set for the standard `Contact` event. The Pixel ID is currently initialized in `index.html`.

## Production pages and prerendering

`npm run build` builds the Vite assets and then runs `scripts/prerender.mjs`. The prerender step loads the production API collections directly (independent of the development-only `VITE_API_BASE_URL` override) and writes HTML for the homepage, static content pages, destination hubs, indexed tour/blog records, and travel-intent pages. It also writes `dist/404.html` and replaces `dist/sitemap.xml` with URLs for indexable content. Tours and blogs must be available from the API for the build to complete; an unavailable required collection fails the build instead of shipping empty pages.

The generated pages include their route-specific metadata and serialized data for React hydration. To add or change a travel-intent route, update `src/data/seoPages.js`; the prerender script discovers those pages at build time. Vercel serves the generated static paths directly and uses the generated 404 page rather than rewriting every unknown URL to the homepage.

Set the real `VITE_GA4_MEASUREMENT_ID` and `VITE_GSC_VERIFICATION_TOKEN` values in the deployment environment before launch. They are intentionally omitted until supplied by the site owner.
