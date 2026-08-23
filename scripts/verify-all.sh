#!/usr/bin/env bash
set -e

echo "============================================================"
echo "P2P ENERGY TRADING PLATFORM — FULL SYSTEM VERIFICATION"
echo "============================================================"

echo ""
echo "[1/4] Running Smart Contract Tests (Hardhat)..."
cd contracts
npx hardhat test
cd ..

echo ""
echo "[2/4] Measuring Smart Contract Gas Units..."
cd contracts
npx hardhat run scripts/gasReport.js
cd ..

echo ""
echo "[3/4] Running Backend REST, Concurrency & E2E Lifecycle Tests (Jest)..."
cd backend
npm test
cd ..

echo ""
echo "[4/4] Verifying Frontend TypeScript Types & Build (tsc)..."
cd frontend
npx tsc --noEmit
cd ..

echo ""
echo "==========================================================="
echo "✅ ALL VERIFICATION SUITES PASSED CLEANLY (100% GREEN)"
echo "==========================================================="
