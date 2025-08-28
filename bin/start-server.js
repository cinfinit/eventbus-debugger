#!/usr/bin/env node
const { spawn } = require('child_process');
const path = require('path');

const serverPath = path.join(__dirname, '../server/server.js');

const child = spawn('node', [serverPath], {
  stdio: 'inherit',
  shell: true
});
