import { randomBytes, scryptSync } from 'node:crypto';
// Read from stdin, never CLI arguments or committed source.
let password = '';
for await (const chunk of process.stdin) password += chunk;
password = password.replace(/\r?\n$/, '');
if (password.length < 16 || password.length > 256) throw new Error('Use a unique password of 16–256 characters.');
const salt = randomBytes(16).toString('hex');
console.log(`scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`);
