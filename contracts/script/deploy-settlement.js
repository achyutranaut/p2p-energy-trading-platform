const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

const REGISTRY_PATH = path.join(__dirname, "..", "deployedAddresses.json");

function loadRegistry() {
  if (!fs.existsSync(REGISTRY_PATH)) return null;
  return JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
}

async function main() {
  const registry = loadRegistry();

  // Safety guard: refuse to redeploy if an address is already on record
  // for this network. Prevents accidentally burning testnet POL on a
  // duplicate deployment.
  if (registry?.contracts?.TradeSettlement?.address) {
    console.log("TradeSettlement is already deployed on record:");
    console.log("  Address:", registry.contracts.TradeSettlement.address);
    console.log("Skipping deployment. Delete/edit deployedAddresses.json if you really want to redeploy.");
    return;
  }

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const ENERGY_TOKEN_ADDRESS = registry?.contracts?.EnergyToken?.address;
  if (!ENERGY_TOKEN_ADDRESS) {
    throw new Error("EnergyToken address not found in deployedAddresses.json — deploy EnergyToken first.");
  }

  const treasury = deployer.address;
  const feeBps = 50;

  const TradeSettlement = await hre.ethers.getContractFactory("TradeSettlement");
  const tradeSettlement = await TradeSettlement.deploy(ENERGY_TOKEN_ADDRESS, treasury, feeBps);
  await tradeSettlement.waitForDeployment();
  const address = await tradeSettlement.getAddress();

  console.log("TradeSettlement deployed to:", address);

  // Persist to registry so future runs are guarded
  const updated = {
    network: "amoy",
    chainId: 80002,
    contracts: {
      EnergyToken: { address: ENERGY_TOKEN_ADDRESS },
      TradeSettlement: {
        address,
        constructorArgs: { energyToken: ENERGY_TOKEN_ADDRESS, treasury, feeBasisPoints: feeBps },
      },
    },
    deployedAt: new Date().toISOString(),
  };
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(updated, null, 2));
  console.log("Saved to deployedAddresses.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});