const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

// Start Next.js app
const nextProcess = exec('npm run dev', {
  cwd: path.resolve(__dirname, '..'),
});

nextProcess.stdout.on('data', (data) => {
  console.log(`Next.js: ${data}`);
  
  // Once Next.js is running, start ngrok
  if (data.includes('ready') && data.includes('started')) {
    console.log('Starting ngrok tunnel...');
    const ngrokProcess = exec('ngrok http 3000');
    
    ngrokProcess.stdout.on('data', (ngrokData) => {
      console.log(`ngrok: ${ngrokData}`);
    });
    
    ngrokProcess.stderr.on('data', (ngrokErr) => {
      console.error(`ngrok error: ${ngrokErr}`);
    });
  }
});

nextProcess.stderr.on('data', (data) => {
  console.error(`Next.js error: ${data}`);
});

console.log('Starting Next.js development server...');

// Handle script termination
process.on('SIGINT', () => {
  console.log('Stopping processes...');
  exec('killall ngrok');
  nextProcess.kill();
  process.exit();
});
