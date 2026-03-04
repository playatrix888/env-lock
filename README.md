# Environment Secrets Lock 🔒

Encrypt .env files before committing to git. Never leak API keys again.

## What It Does

Prevents accidental secret commits by encrypting `.env` files before they reach git. Uses AES-256-GCM encryption with password-derived keys.

## Quick Start

```bash
# Install
npm install -g

# Encrypt your .env file (before committing)
env-lock encrypt -i .env -p YOUR_PASSWORD -o .env.locked

# Decrypt when you need it
env-lock decrypt -i .env.locked -p YOUR_PASSWORD -o .env

# Use in CI/CD
# Store password in environment variable
env-lock encrypt -p $ENV_LOCK_PASSWORD
```

## Features

- ✅ **AES-256-GCM Encryption**: Military-grade encryption
- ✅ **Password-derived keys**: No keys to manage, remember one password
- ✅ **Pre-commit hook ready**: Block unencrypted `.env` commits
- ✅ **Verify integrity**: Check if locked file is valid
- ✅ **List all env files**: See what's encrypted and what's not

## Why It Wins

1. **Universal Pain Point**: Every developer has committed `.env` with `sk-12345` at least once
2. **Clear Value**: Prevents credential leaks, protects reputation
3. **Simple UX**: One password for all your secrets
4. **Git-friendly**: `.env.locked` files safe to commit
5. **CI/CD Compatible**: Works in pipelines with env vars

## Usage

### Encrypt Before Committing

```bash
# Your repo now has .env (secrets!)
git status

# Encrypt it
env-lock encrypt -i .env -p my-secret-password -o .env.locked

# Commit safely
git add .env.locked
git commit -m "feat: lock environment secrets"
# .env is now safe, .env.locked is tracked
```

### Decrypt for Local Development

```bash
# Need to make changes to .env?
# Decrypt it first
env-lock decrypt -i .env.locked -p my-secret-password -o .env

# Make changes
echo "NEW_SECRET=value" >> .env

# Re-encrypt
env-lock encrypt -i .env -p my-secret-password -o .env.locked

# Commit
git add .env.locked
git commit -m "feat: update environment config"
```

### Team Workflow

```bash
# Team member A encrypts with team password
env-lock encrypt -p team-secret-2024

# Team member B decrypts and works
env-lock decrypt -p team-secret-2024

# Both have same .env.locked, but different .env (local changes)
```

## Pre-commit Hook Setup

Add this to your `.git/hooks/pre-commit`:

```bash
#!/bin/bash
# Check if .env exists and is not encrypted
if [ -f ".env" ] && [ ! -f ".env.locked" ]; then
  echo "❌ Error: .env is not encrypted! Run: env-lock encrypt -i .env"
  exit 1
fi

# Warn if .env and .env.locked both exist
if [ -f ".env" ] && [ -f ".env.locked" ]; then
  echo "⚠️  Warning: Both .env and .env.locked exist. Only commit .env.locked!"
  exit 1
fi
```

Or use Husky (recommended):

```bash
npm install husky
npx husky set .husky/pre-commit "./pre-commit.sh"
```

## CI/CD Integration

```yaml
# .github/workflows/deploy.yml
env:
  ENV_LOCK_PASSWORD: ${{ secrets.ENV_LOCK_PASSWORD }}

steps:
  - name: Decrypt environment
    run: env-lock decrypt -p $ENV_LOCK_PASSWORD -i .env.locked

  - name: Deploy
    run: npm run deploy
```

## Security Model

**Encryption**: AES-256-GCM (authenticated encryption)
**Key Derivation**: scrypt (password + salt → key)
**Salt**: 16 random bytes per encryption
**IV**: 16 random bytes per encryption
**Key Length**: 32 bytes + 16 bytes (auth tag)
**Password Strategy**: User-provided, not stored anywhere

## FAQ

**Q: Where's my password stored?**
A: Nowhere. You remember it. We don't store keys, we derive them.

**Q: What if I forget my password?**
A: You can't decrypt without it. That's the feature. But you only lose the encrypted version - your original `.env` is safe on your machine.

**Q: Is this more secure than .env.example?**
A: Yes. `.env.example` is meant to be committed. `.env` with secrets should be committed as `.env.locked`. `.env` stays local.

**Q: Can I have multiple .env files?**
A: Yes. Each file is encrypted independently with the same password (or different if you want).

## Requirements

- Node.js 16+
- Git 2.0+

## License

MIT - GAMBLEG

---

**Stop committing secrets. Start encrypting.** 🔒

Built by @GAMBLEG • https://github.com/YOUR_USERNAME/env-lock
