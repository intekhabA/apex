import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRoutes } from './App';
import { PUBLIC_ROUTES_SEO, buildJsonLdForRoute } from './data/seoConfig';

export function render(url: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        enabled: false,
      },
    },
  });

  const html = renderToString(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </QueryClientProvider>
    </React.StrictMode>
  );

  const normalizedPath = url === '/' ? '/' : url.replace(/\/+$/, '');
  const lookupKey = normalizedPath.startsWith('/verify/') ? '/verify' : normalizedPath;
  const meta = PUBLIC_ROUTES_SEO[lookupKey] || PUBLIC_ROUTES_SEO['/'];
  const jsonLd = buildJsonLdForRoute(lookupKey);

  return {
    html,
    meta,
    jsonLd,
  };
}
