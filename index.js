const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple API key protection. If API_KEY is set, every request must send
// a matching X-API-Key header. If unset, the proxy stays open (no break).
const API_KEY = process.env.API_KEY;
app.use((req, res, next) => {
  if (API_KEY && req.headers['x-api-key'] !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

// Token endpoint
app.post('/token', async (req, res) => {
  try {
    const r = await fetch('https://api.avito.ru/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=client_credentials&client_id=${req.body.client_id}&client_secret=${req.body.client_secret}`
    });
    const d = await r.json();
    res.json(d);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Proxy all Avito API calls
app.all('/api/*', async (req, res) => {
  const path = req.params[0];
  const url = `https://api.avito.ru/${path}${req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''}`;
  try {
    const r = await fetch(url, {
      method: req.method,
      headers: {
        'Authorization': req.headers.authorization,
        'Content-Type': 'application/json'
      },
      body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined
    });
    const d = await r.json();
    res.json(d);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

app.listen(process.env.PORT || 3000, () => console.log('Proxy running'));
