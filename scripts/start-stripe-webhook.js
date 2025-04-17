const { exec, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

console.log('🔄 Starting Stripe webhook forwarding...');

// Check if Stripe CLI is installed
exec('stripe --version', (error) => {
  if (error) {
    console.error('❌ Stripe CLI not found!');
    console.log('\nPlease install Stripe CLI using one of these methods:');
    console.log('\n1. Using Chocolatey (Run as Administrator):');
    console.log('   choco install stripe-cli');
    console.log('\n2. Direct download:');
    console.log('   Visit: https://github.com/stripe/stripe-cli/releases/latest');
    console.log('   Download the Windows ZIP and add to PATH');
    process.exit(1);
  }

  // If Stripe CLI is found, start webhook forwarding
  console.log('✅ Stripe CLI found');
  console.log('🔄 Forwarding events to http://localhost:3000/api/webhooks/stripe');

  const stripeProcess = spawn('stripe', [
    'listen',
    '--forward-to',
    'http://localhost:3000/api/webhooks/stripe'
  ], {
    stdio: 'inherit'
  });

  stripeProcess.on('error', (err) => {
    console.error('❌ Failed to start Stripe CLI:', err.message);
  });

  console.log('\n⭐ Copy the webhook signing secret to your .env.local file as STRIPE_WEBHOOK_SECRET');
});
