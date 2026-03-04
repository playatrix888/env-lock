#!/usr/bin/env node

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// Constants
const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const KEY_LENGTH = 32;
const AUTH_TAG_LENGTH = 16;

// Key derivation (scrypt) - simplified version
function deriveKey(password, salt, keyLength = KEY_LENGTH) {
  const hash = crypto.scryptSync(password, salt, {
    cost: 2 ** 16,
    blockSize: 8,
    keyLength: keyLength
  });
  return Buffer.from(hash);
}

// Generate random IV and salt
function generateRandomBytes(length) {
  return crypto.randomBytes(length);
}

// Encrypt
function encrypt(text, password) {
  const salt = generateRandomBytes(IV_LENGTH);
  const key = deriveKey(password, salt, KEY_LENGTH + AUTH_TAG_LENGTH);
  const iv = generateRandomBytes(IV_LENGTH);
  
  const cipher = crypto.createCipheriv(ALGORITHM, key.slice(0, KEY_LENGTH), iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted = cipher.final('hex');
  
  // Prepend salt and IV
  const saltHex = salt.toString('hex');
  const ivHex = iv.toString('hex');
  
  return `${saltHex}:${ivHex}:${encrypted}`;
}

// Decrypt
function decrypt(encryptedData, password) {
  const parts = encryptedData.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted data format');
  }
  
  const [saltHex, ivHex, encrypted] = parts;
  const salt = Buffer.from(saltHex, 'hex');
  const iv = Buffer.from(ivHex, 'hex');
  
  const key = deriveKey(password, salt, KEY_LENGTH + AUTH_TAG_LENGTH);
  
  const decipher = crypto.createDecipheriv(ALGORITHM, key.slice(0, KEY_LENGTH), iv);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted = decipher.final('utf8');
  
  return decrypted;
}

// Export for testing
module.exports = { encrypt, decrypt };
