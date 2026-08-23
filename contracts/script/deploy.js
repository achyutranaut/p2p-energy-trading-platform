const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const EnergyToken = await hre.ethers.getContractFactory("EnergyToken");
  const energyToken = await EnergyToken.deploy();
  await energyToken.waitForDeployment();
  console.log("EnergyToken deployed to:", await energyToken.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});