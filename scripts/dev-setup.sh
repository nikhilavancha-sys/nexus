#!/usr/bin/env bash

set -e

echo "=========================================================="
echo "          NEXUS Workspace Dev Setup & Bootstrap          "
echo "=========================================================="

if [ ! -f .env ]; then
  echo "Copying .env.example -> .env"
  cp .env.example .env
fi

echo "1. Starting Docker Containers (Postgres pgvector, Redis, MinIO)..."
docker-compose up -d postgres redis minio

echo "Waiting 5 seconds for PostgreSQL node to initialize..."
sleep 5

echo "2. Installing Monorepo dependencies..."
pnpm install

echo "3. Building Shared Package..."
pnpm --filter @nexus/shared build

echo "4. Running Database Migrations & Seeding..."
pnpm --filter nexus-backend prisma generate
pnpm --filter nexus-backend prisma db push
pnpm --filter nexus-backend prisma db seed

echo "=========================================================="
echo "NEXUS Environment Ready!"
echo "Start dev services with: pnpm dev"
echo "=========================================================="
