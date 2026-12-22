import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { hashAdminPassword } from '../server/auth';

async function main() {
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    stdout.write('This generates ADMIN_PASSWORD_HASH locally. The password is not stored.\n');
    const password = await rl.question('Admin password (minimum 12 characters): ');
    const confirmation = await rl.question('Repeat admin password: ');
    if (password !== confirmation) throw new Error('Passwords do not match');
    const hash = await hashAdminPassword(password);
    stdout.write(`\nADMIN_PASSWORD_HASH=${hash}\n`);
    stdout.write('Paste only this hash into Netlify environment variables. Do not commit it.\n');
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
