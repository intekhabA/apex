import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { seoApi } from '@/api/seoService';
import { buildJsonLdForRoute, PUBLIC_ROUTES_SEO, SITE_URL } from '@/data/seoConfig';

export interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
}

export function useSEO(props?: SEOProps) {
  const { data: publicSEO } = useQuery({
    queryKey: ['publicSEO'],
    queryFn: seoApi.getPublicSEO,
    staleTime: 10 * 60 * 1000,
    enabled: typeof window !== 'undefined',
  });

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const currentPath = window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '');
    const routeDefault = PUBLIC_ROUTES_SEO[currentPath];

    const setMetaTag = (attribute: string, value: string, content: string) => {
      let element = document.querySelector(`meta[${attribute}="${value}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, value);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 1. Robots Indexing Directives
    if (props?.noIndex) {
      setMetaTag('name', 'robots', 'noindex, nofollow');
      setMetaTag('name', 'googlebot', 'noindex, nofollow');
      setMetaTag('name', 'bingbot', 'noindex, nofollow');
    } else {
      setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
      setMetaTag('name', 'googlebot', 'index, follow, max-snippet:-1, max-image-preview:large');
      setMetaTag('name', 'bingbot', 'index, follow');
    }

    // 2. Page Title
    const activeTitle =
      props?.title ||
      routeDefault?.title ||
      publicSEO?.meta_title ||
      PUBLIC_ROUTES_SEO['/'].title;
    document.title = activeTitle;

    // 3. Meta Description
    const activeDesc =
      props?.description ||
      routeDefault?.description ||
      publicSEO?.meta_description ||
      PUBLIC_ROUTES_SEO['/'].description;
    setMetaTag('name', 'description', activeDesc);
    setMetaTag('name', 'title', activeTitle);

    // 4. Meta Keywords
    const activeKeywords = props?.keywords || routeDefault?.keywords || publicSEO?.meta_keywords;
    if (activeKeywords) {
      setMetaTag('name', 'keywords', activeKeywords);
    }

    // 5. Canonical URL (strictly standardized to non-www https://trustmylab.in)
    const canonicalHref =
      props?.canonical ||
      routeDefault?.canonical ||
      `${SITE_URL}${currentPath === '/' ? '/' : currentPath}`;
    let canonicalTag = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement('link');
      canonicalTag.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute('href', canonicalHref);

    // 6. Open Graph Tags
    setMetaTag('property', 'og:url', canonicalHref);
    setMetaTag('property', 'og:title', props?.ogTitle || activeTitle);
    setMetaTag('property', 'og:description', props?.ogDescription || activeDesc);
    setMetaTag('property', 'og:image', props?.ogImage || publicSEO?.og_image_url || `${SITE_URL}/og-image.png`);

    // 7. Twitter Cards
    setMetaTag('name', 'twitter:url', canonicalHref);
    setMetaTag('name', 'twitter:title', props?.ogTitle || activeTitle);
    setMetaTag('name', 'twitter:description', props?.ogDescription || activeDesc);
    setMetaTag('name', 'twitter:image', props?.ogImage || publicSEO?.og_image_url || `${SITE_URL}/og-image.png`);

    // 8. Structured Data (JSON-LD)
    if (!props?.noIndex) {
      const schemaPayload = props?.jsonLd || buildJsonLdForRoute(currentPath);
      let jsonLdScript = document.getElementById('trustmylab-jsonld') as HTMLScriptElement | null;
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.id = 'trustmylab-jsonld';
        jsonLdScript.type = 'application/ld+json';
        document.head.appendChild(jsonLdScript);
      }
      jsonLdScript.textContent = JSON.stringify(schemaPayload);
    }

    // 9. Site Verification if configured
    if (publicSEO?.google_site_verification) {
      setMetaTag('name', 'google-site-verification', publicSEO.google_site_verification);
    }
    if (publicSEO?.bing_site_verification) {
      setMetaTag('name', 'msvalidate.01', publicSEO.bing_site_verification);
    }
  }, [props, publicSEO]);

  return { seo: publicSEO };
}
