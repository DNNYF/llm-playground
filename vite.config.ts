import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    inspectAttr(),
    react(),
    {
      name: 'api-proxy',
      configureServer(server) {
        server.middlewares.use('/api/proxy', async (req, res) => {
          const url = new URL(req.url || '', 'http://localhost');
          const target = url.searchParams.get('target');
          const proxyPath = url.pathname.slice(1); // remove leading /

          if (!target) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: 'Missing target' }));
            return;
          }

          const fetchUrl = `${target}/${proxyPath}`;
          const headers: Record<string, string> = {};
          if (req.headers.authorization) headers['Authorization'] = req.headers.authorization as string;
          if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'] as string;

          const fetchOptions: RequestInit = { method: req.method, headers };

          if (req.method !== 'GET' && req.method !== 'HEAD') {
            const chunks: Buffer[] = [];
            for await (const chunk of req) chunks.push(chunk as Buffer);
            fetchOptions.body = Buffer.concat(chunks);
          }

          try {
            const response = await fetch(fetchUrl, fetchOptions);
            res.statusCode = response.status;
            response.headers.forEach((value, key) => {
              if (!['transfer-encoding', 'content-encoding'].includes(key.toLowerCase())) {
                res.setHeader(key, value);
              }
            });
            if (response.body) {
              const reader = (response.body as ReadableStream<Uint8Array>).getReader();
              while (true) {
                const { done, value } = await reader.read();
                if (done) { res.end(); return; }
                res.write(value);
              }
            } else {
              res.end();
            }
          } catch (err: any) {
            res.statusCode = 502;
            res.end(JSON.stringify({ error: err.message }));
          }
        });
      },
    },
  ],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
