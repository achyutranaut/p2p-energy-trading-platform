const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const ENERGY_TOKEN_ADDRESS = "0x9e465482750cc52A736E3A60f6D567DD57B6027A";

  const EnergyToken = await hre.ethers.getContractFactory("EnergyToken");
  const token = EnergyToken.attach(ENERGY_TOKEN_ADDRESS);

  const amount = hre.ethers.parseEther("10000"); // 10,000 ENGY tokens
  const tx = await token.mint(deployer.address, amount);
  await tx.wait();

  const balance = await token.balanceOf(deployer.address);
  console.log("Minted. New balance:", hre.ethers.formatEther(balance), "ENGY");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
