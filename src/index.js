#!/usr/bin/env node

const { Command } = require('commander');
const fs = require('fs');
const path = require('path');
const { encrypt, decrypt } = require('./crypto');

const program = new Command();

program
  .name('env-lock')
  .description('Encrypt and lock .env files before committing to git')
  .version('0.1.0');

// Encrypt command
program
  .command('encrypt')
  .description('Encrypt .env file to .env.locked')
  .option('-i, --input <file>', 'Input file (default: .env)', '.env')
  .option('-p, --password <pwd>', 'Encryption password', '')
  .option('-o, --output <file>', 'Output file (default: .env.locked)', '.env.locked')
  .action((options) => {
    const inputFile = options.input;
    const outputFile = options.output;
    const password = options.password;

    if (!password) {
      console.error('❌ Password required. Use -p or --password');
      process.exit(1);
    }

    if (!fs.existsSync(inputFile)) {
      console.error(`❌ Input file not found: ${inputFile}`);
      process.exit(1);
    }

    const content = fs.readFileSync(inputFile, 'utf8');
    const encrypted = encrypt(content, password);

    fs.writeFileSync(outputFile, encrypted, 'utf8');
    console.log(`✅ Encrypted ${inputFile} → ${outputFile}`);
    console.log('🔐 Password required for decryption');
  });

// Decrypt command
program
  .command('decrypt')
  .description('Decrypt .env.locked file back to .env')
  .option('-i, --input <file>', 'Input file (default: .env.locked)', '.env.locked')
  .option('-p, --password <pwd>', 'Decryption password', '')
  .option('-o, --output <file>', 'Output file (default: .env)', '.env')
  .action((options) => {
    const inputFile = options.input;
    const outputFile = options.output;
    const password = options.password;

    if (!password) {
      console.error('❌ Password required. Use -p or --password');
      process.exit(1);
    }

    if (!fs.existsSync(inputFile)) {
      console.error(`❌ Input file not found: ${inputFile}`);
      process.exit(1);
    }

    const encryptedContent = fs.readFileSync(inputFile, 'utf8');
    
    try {
      const decrypted = decrypt(encryptedContent, password);
      fs.writeFileSync(outputFile, decrypted, 'utf8');
      console.log(`✅ Decrypted ${inputFile} → ${outputFile}`);
    } catch (error) {
      console.error('❌ Decryption failed. Wrong password?');
      process.exit(1);
    }
  });

// Verify command
program
  .command('verify')
  .description('Verify .env.locked file integrity')
  .option('-i, --input <file>', 'Input file (default: .env.locked)', '.env.locked')
  .action((options) => {
    const inputFile = options.input;

    if (!fs.existsSync(inputFile)) {
      console.error(`❌ File not found: ${inputFile}`);
      process.exit(1);
    }

    const content = fs.readFileSync(inputFile, 'utf8');
    const parts = content.split(':');
    
    if (parts.length === 3) {
      console.log('✅ Encrypted file format valid');
    } else {
      console.error('❌ Invalid encrypted file format');
    }
  });

// List command
program
  .command('list')
  .description('List all .env and .env.locked files')
  .action(() => {
    const files = fs.readdirSync(process.cwd());
    const envFiles = files.filter(f => f === '.env');
    const lockedFiles = files.filter(f => f === '.env.locked');

    console.log('\n📁 Environment Files:');
    if (envFiles.length) {
      envFiles.forEach(f => console.log(`  ⚠️  ${f} (unencrypted!)`));
    } else {
      console.log('  ✅ No unencrypted .env files');
    }

    console.log('\n🔒 Locked Files:');
    if (lockedFiles.length) {
      lockedFiles.forEach(f => console.log(`  🔒 ${f}`));
    } else {
      console.log('  ℹ️  No locked files');
    }
  });

program.parse(process.argv);
