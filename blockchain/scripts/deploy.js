import hardhat from "hardhat";
const { ethers } = hardhat;
import fs from "node:fs";
import path from "node:path";

async function main() {
  const CarbonChain = await ethers.getContractFactory("CarbonChain");
  const carbonChain = await CarbonChain.deploy();
  await carbonChain.waitForDeployment();

  const address = await carbonChain.getAddress();
  const payload = JSON.stringify({ address, chainId: 31337 }, null, 2);

  const frontendAbiDir = path.resolve("../frontend/src/abi");
  fs.mkdirSync(frontendAbiDir, { recursive: true });
  fs.writeFileSync(path.join(frontendAbiDir, "contract-address.json"), payload);

  const backendAbiDir = path.resolve("../backend/src/abi");
  fs.mkdirSync(backendAbiDir, { recursive: true });
  fs.writeFileSync(path.join(backendAbiDir, "contract-address.json"), payload);

  console.log(`CarbonChain deployed to ${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
