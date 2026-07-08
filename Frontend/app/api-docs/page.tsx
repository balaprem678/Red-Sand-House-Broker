'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';

export default function ApiDocsPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadSwaggerUI = async () => {
      if (typeof window === 'undefined') return;

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css';
      document.head.appendChild(link);

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js';
      script.onload = () => {
        const SwaggerUIBundle = (window as any).SwaggerUIBundle;
        if (SwaggerUIBundle && containerRef.current) {
          SwaggerUIBundle({
            url: '/api/docs',
            dom_id: '#swagger-ui',
            presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
            layout: 'BaseLayout',
            deepLinking: true,
            showExtensions: true,
            showCommonExtensions: true,
            tryItOutEnabled: true,
            requestInterceptor: (req: any) => {
              const token = localStorage.getItem('rn_access_token');
              if (token) req.headers['Authorization'] = `Bearer ${token}`;
              return req;
            },
          });
        }
      };
      document.body.appendChild(script);

      return () => {
        document.head.removeChild(link);
        document.body.removeChild(script);
      };
    };

    loadSwaggerUI();
  }, []);

  return (
    <div className="pt-16 min-h-screen bg-white">
      {/* Header bar */}
      <div className="bg-gray-900 text-white py-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-1.5 text-gray-300 hover:text-white text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" /> RealNest
          </Link>
          <span className="text-gray-600">/</span>
          <h1 className="text-white font-semibold">API Documentation</h1>
          <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full font-medium">v1.0.0</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-300">
          <span>OpenAPI 3.0</span>
          <a href="/api/docs" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-white transition-colors">
            Raw JSON <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Info bar */}
      <div className="bg-blue-50 border-b border-blue-100 px-6 py-3">
        <p className="text-sm text-blue-700 max-w-5xl mx-auto">
          <strong>Authentication:</strong> Most endpoints require a Bearer token.
          Sign in via <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">POST /api/auth/login</code> to get your token,
          then use it in the <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">Authorize</code> button below.
          The page auto-reads your stored token if you're already signed in.
        </p>
      </div>

      {/* Swagger UI mount point */}
      <div ref={containerRef} id="swagger-ui" className="min-h-screen" />
    </div>
  );
}
