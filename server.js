const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const publicDir = path.join(__dirname, 'public');
const imagesDir = path.join(__dirname, 'images');

// In-memory submission store for contact & diagnostic forms (ephemeral)
const submissions = [];

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static site from public/ and optional image assets from images/
app.use(express.static(publicDir));
app.use('/images', express.static(imagesDir));

// Handle Netlify-style form POSTs from public/site.js and native form actions
function handleFormSubmission(req, res) {
  const data = req.body || {};
  if (!data['bot-field']) {
    submissions.push({
      form: data['form-name'] || 'contact',
      receivedAt: new Date().toISOString(),
      data
    });
  }
  const accept = req.headers.accept || '';
  if (accept.includes('text/html')) {
    return res.redirect(303, '/merci/');
  }
  return res.status(200).json({ ok: true });
}

app.post('/', handleFormSubmission);
app.post('/merci/', handleFormSubmission);

// 404 fallback
app.use((req, res) => {
  res.status(404).sendFile(path.join(publicDir, '404.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`MR TSIORY static server listening on http://${HOST}:${PORT}`);
});
