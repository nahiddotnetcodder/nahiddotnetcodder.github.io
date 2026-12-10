#!/usr/bin/env node
/**
 * Generates a PBKDF2-SHA256 password hash compatible with worker/index.js.
 * Usage:
 *   npm run hash-password
 *   node worker/scripts/hash-password.mjs "YourStrongPassword!"
 */
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const ITERATIONS = 100000;
const KEY_LENGTH = 32;

async function main() {
  let password = process.argv[2];

  if (!password) {
    const rl = readline.createInterface({ input, output });
    password = await rl.question('Enter admin password to hash: ');
    rl.close();
  }

  if (!password || password.length < 8) {
    console.error('Error: Please choose a password with at least 8 characters.');
    process.exit(1);
  }

  const salt = crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, 'sha256');
  const formatted = `pbkdf2_sha256$${ITERATIONS}$${salt.toString('hex')}$${derived.toString('hex')}`;

  console.log('\nGenerated ADMIN_PASSWORD_HASH:\n');
  console.log(formatted);
  console.log('\nStore it securely in Cloudflare Workers:');
  console.log('  cd worker && npx wrangler secret put ADMIN_PASSWORD_HASH\n');
}

main();
