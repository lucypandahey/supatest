import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying YieldDistributor with:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Deployer balance:", hre.ethers.formatEther(balance));

  const YieldDistributor = await hre.ethers.getContractFactory("YieldDistributor");
  const contract = await YieldDistributor.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("YieldDistributor deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
