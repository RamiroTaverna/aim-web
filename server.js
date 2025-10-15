import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;



const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'leaderboard.json');


// Ensure data dir + file
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify([]), 'utf-8');


app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());


// Helpers
function readBoard() {
try {
const raw = fs.readFileSync(DB_FILE, 'utf-8');
return JSON.parse(raw);
} catch (e) { return []; }
}
function writeBoard(data) {
fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}


// API Leaderboard
app.get('/api/leaderboard', (req, res) => {
const board = readBoard()
.sort((a, b) => b.score - a.score)
.slice(0, 20);
res.json(board);
});


app.post('/api/score', (req, res) => {
const { name, score, accuracy, timestamp } = req.body || {};
if (!name || typeof score !== 'number' || score < 0) {
return res.status(400).json({ error: 'Datos inválidos' });
}
const item = {
id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
name: String(name).slice(0, 20),
score: Math.floor(score),
accuracy: Math.max(0, Math.min(100, Number(accuracy) || 0)),
timestamp: timestamp || new Date().toISOString()
};
const board = readBoard();
board.push(item);
writeBoard(board);
res.json({ ok: true, item });
});


app.listen(PORT, () => console.log(`Aim Trainer listo en http://localhost:${PORT}`));