const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3456;
const LOG_FILE = path.join(__dirname, '../logs/events.log');

// Middleware
app.use(cors());
app.use(bodyParser.json());


// Ensure logs folder exists
fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
app.use('/dashboard', express.static(path.join(__dirname, '../dashboard')));

// POST: Write log
app.post('/api/log-event', (req, res) => {
  const entry = { ...req.body, receivedAt: Date.now() };
  fs.appendFile(LOG_FILE, JSON.stringify(entry) + '\n', (err) => {
    if (err) return res.status(500).send('Error writing log');
    res.status(200).send('Logged');
  });
});

// GET: Read logs
// app.get('/api/event-logs', (req, res) => {
//   fs.readFile(LOG_FILE, 'utf8', (err, data) => {
//     if (err) return res.status(500).send('Error reading logs');
//     const lines = data.trim().split('\n').map(JSON.parse);
//     res.json(lines);
//   });
// });

// GET: Read logs
app.get('/api/event-logs', (req, res) => {
  fs.readFile(LOG_FILE, 'utf8', (err, data) => {
    if (err && err.code !== 'ENOENT') {
      return res.status(500).send('Error reading logs');
    }

    if (!data || data.trim() === '') {
      return res.json([]); // Return empty array if log is empty
    }

    try {
      const logs = data
        .trim()
        .split('\n')
        .filter(Boolean) // Remove empty lines
        .map((line) => JSON.parse(line));

      res.json(logs);
    } catch (parseErr) {
      console.error('Error parsing logs:', parseErr);
      return res.status(500).send('Log file is corrupted');
    }
  });
});

app.listen(PORT, () => {
  console.log(`🟢 EventBus Debugger server running at http://localhost:${PORT}`);
});
