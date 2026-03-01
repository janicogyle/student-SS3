const bcrypt = require('bcryptjs');

/**
 * Utility to generate bcrypt password hashes for database insertion
 * Usage: node scripts/hashPassword.js "YourPassword"
 */

const password = process.argv[2];

if (!password) {
  console.error('Error: Password argument required');
  console.log('Usage: node scripts/hashPassword.js "YourPassword"');
  process.exit(1);
}

const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Hashing failed:', err);
    process.exit(1);
  }

  console.log('\nPassword hashed successfully\n');
  console.log('Original:', password);
  console.log('Hash:', hash);
  console.log('\nUse this hash in your database INSERT statements.\n');
});
