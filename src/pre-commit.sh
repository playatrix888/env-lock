#!/bin/bash

# Pre-commit hook: Block unencrypted .env files
# This prevents accidental secret commits to git

set -e  # Exit on error

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Find .env files
ENV_FILES=$(find . -maxdepth 1 -name ".env")

LOCKED_FILES=$(find . -maxdepth 1 -name ".env.locked")

# Check if .env exists and is not encrypted
if [ -n "$ENV_FILES" ]; then
  # Check for corresponding .env.locked files
  for env_file in $ENV_FILES; do
    # Get base name (strip leading ./)
    base_name="${env_file#*/}"
    
    # Check if locked version exists
    if [ ! -f "${base_name}.locked" ]; then
      echo -e "${RED}❌ Error: $env_file is not encrypted!"
      echo -e "${YELLOW}Run: env-lock encrypt -i $env_file -p YOUR_PASSWORD -o ${base_name}.locked${NC}"
      exit 1
    fi
  done
  
  # Check if both .env and .env.locked exist
  for env_file in $ENV_FILES; do
    base_name="${env_file#*/}"
    if [ -f "${base_name}.locked" ]; then
      echo -e "${YELLOW}⚠️  Warning: Both $env_file and ${base_name}.locked exist"
      echo -e "${NC}Only commit ${base_name}.locked to git (not $env_file)${NC}"
    fi
  done
fi

# If only .env.locked files exist, that's fine
if [ -n "$LOCKED_FILES" ]; then
  echo -e "${GREEN}✅ All .env files are encrypted (.env.locked present)${NC}"
  exit 0
fi

# No .env files found
echo -e "${NC}ℹ️  No .env files found in staging area${NC}"
exit 0
