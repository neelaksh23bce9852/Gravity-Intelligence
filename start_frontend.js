#!/usr/bin/env node
/*
Frontend startup script for GravityShield
*/

const { spawn } = require('child_process');
const path = require('path');

console.log('Starting GravityShield Frontend...');
console.log('Frontend will be available at: http://localhost:5173');

const vite = spawn('npm', ['run', 'dev'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

vite.on('close', (code) => {
  console.log(`Frontend process exited with code ${code}`);
});

vite.on('error', (err) => {
  console.error('Failed to start frontend:', err);
});
