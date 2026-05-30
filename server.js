import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;

// Proxy endpoint to bypass CORS
app.all('/api/proxy/:path(*)', async (req, res) => {
  const targetPath = req.params.path; // everything after /api/proxy/
  const targetUrl = req.query.target; // base URL passed as query param

  if (!targetUrl) {
    return res.status(400).json({ error: 'Missing target query param' });
  }

  const url = `${targetUrl}/${targetPath}`;

  try {
    const headers = {};
    if (req.headers.authorization) headers['Authorization'] = req.headers.authorization;
    if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];

    const fetchOptions = {
      method: req.method,
      headers,
    };

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      // Collect raw body
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      fetchOptions.body = Buffer.concat(chunks);
    }

    const response = await fetch(url, fetchOptions);

    // Forward status and headers
    res.status(response.status);
    response.headers.forEach((value, key) => {
      if (!['transfer-encoding', 'content-encoding'].includes(key.toLowerCase())) {
        res.setHeader(key, value);
      }
    });

    // Stream the response body
    if (response.body) {
      const reader = response.body.getReader();
      const pump = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) { res.end(); return; }
          res.write(value);
        }
      };
      await pump();
    } else {
      res.end();
    }
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

app.use(express.static(join(__dirname, 'dist')));
app.use((req, res) => res.sendFile(join(__dirname, 'dist', 'index.html')));
app.listen(port, () => console.log(`Listening on ${port}`));
