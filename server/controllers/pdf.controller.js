import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { saveJson, readJson } from '../services/storage.service.js';

// Dynamic import for pdf-parse (ES module)
const pdfParseModule = await import('pdf-parse');
const { PDFParse } = pdfParseModule;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DOCS_FILE = path.join(__dirname, '..', 'data', 'docs.json');

export async function extractPdfController(req, res) {
  let pdfParser = null;
  try {
    if (!req.file) return res.status(400).json({ error: 'PDF file is required' });
    const dataBuffer = fs.readFileSync(req.file.path);
    
    // Use PDFParse class (pdf-parse v2.4.5+)
    pdfParser = new PDFParse({ data: dataBuffer });
    const result = await pdfParser.getText();
    const cleaned = (result.text || '')
      .replace(/\s+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    const doc = {
      id: uuidv4(),
      filename: req.file.originalname,
      storedPath: req.file.path,
      text: cleaned,
      createdAt: new Date().toISOString()
    };

    const existing = (await readJson(DOCS_FILE)) || [];
    existing.unshift(doc);
    await saveJson(DOCS_FILE, existing);

    res.json({ id: doc.id, filename: doc.filename, text: doc.text });
  } catch (e) {
    console.error('Error processing PDF:', e);
    res.status(500).json({ error: 'Failed to process PDF', details: e.message });
  } finally {
    // Clean up PDF parser instance
    if (pdfParser) {
      await pdfParser.destroy().catch(() => {});
    }
  }
}

export async function listDocsController(_req, res) {
  const items = (await readJson(DOCS_FILE)) || [];
  res.json({ items: items.map(({ id, filename, createdAt }) => ({ id, filename, createdAt })) });
}

export async function getDocController(req, res) {
  const items = (await readJson(DOCS_FILE)) || [];
  const doc = items.find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json({ id: doc.id, filename: doc.filename, text: doc.text });
}


