import { expect } from "chai";
import hardhat from "hardhat";
const { ethers } = hardhat;

describe("CarbonChain", function () {
  async function deployFixture() {
    const [owner, companyA, companyB, unverified] = await ethers.getSigners();
    const CarbonChain = await ethers.getContractFactory("CarbonChain");
    const contract = await CarbonChain.deploy();
    await contract.waitForDeployment();

    await contract.setCompanyVerification(companyA.address, true);
    await contract.setCompanyVerification(companyB.address, true);

    return { contract, owner, companyA, companyB, unverified };
  }

  it("deploys with the deployer as owner", async function () {
    const { contract, owner } = await deployFixture();
    expect(await contract.owner()).to.equal(owner.address);
  });

  it("allocates credits only from owner to verified wallets", async function () {
    const { contract, companyA, unverified } = await deployFixture();

    await expect(contract.allocateCredits(companyA.address, 500))
      .to.emit(contract, "CreditsAllocated")
      .withArgs(companyA.address, 500);

    expect(await contract.balanceOf(companyA.address)).to.equal(500);
    await expect(contract.connect(companyA).allocateCredits(companyA.address, 1)).to.be.revertedWith("ONLY_OWNER");
    await expect(contract.allocateCredits(unverified.address, 1)).to.be.revertedWith("COMPANY_NOT_VERIFIED");
    await expect(contract.allocateCredits(companyA.address, 0)).to.be.revertedWith("ZERO_QUANTITY");
  });

  it("creates listings and locks credits", async function () {
    const { contract, companyA } = await deployFixture();
    await contract.allocateCredits(companyA.address, 100);

    await expect(contract.connect(companyA).createListing(80, ethers.parseEther("0.01")))
      .to.emit(contract, "CreditsListed");

    expect(await contract.lockedBalanceOf(companyA.address)).to.equal(80);
    expect(await contract.availableBalanceOf(companyA.address)).to.equal(20);
    await expect(contract.connect(companyA).createListing(21, ethers.parseEther("0.01"))).to.be.revertedWith(
      "INSUFFICIENT_CREDITS"
    );
  });

  it("rejects invalid listings", async function () {
    const { contract, companyA, unverified } = await deployFixture();
    await contract.allocateCredits(companyA.address, 10);

    await expect(contract.connect(companyA).createListing(0, ethers.parseEther("0.01"))).to.be.revertedWith(
      "ZERO_QUANTITY"
    );
    await expect(contract.connect(companyA).createListing(1, 0)).to.be.revertedWith("ZERO_PRICE");
    await expect(contract.connect(unverified).createListing(1, ethers.parseEther("0.01"))).to.be.revertedWith(
      "COMPANY_NOT_VERIFIED"
    );
  });

  it("purchases credits atomically and transfers ETH", async function () {
    const { contract, companyA, companyB } = await deployFixture();
    await contract.allocateCredits(companyA.address, 500);
    await contract.allocateCredits(companyB.address, 200);
    await contract.connect(companyA).createListing(100, ethers.parseEther("0.01"));

    await expect(
      contract.connect(companyB).purchaseListing(1, 100, { value: ethers.parseEther("1") })
    ).to.changeEtherBalances([companyB, companyA], [ethers.parseEther("-1"), ethers.parseEther("1")]);

    expect(await contract.balanceOf(companyA.address)).to.equal(400);
    expect(await contract.balanceOf(companyB.address)).to.equal(300);
    const listing = await contract.getListing(1);
    expect(listing.active).to.equal(false);
  });

  it("supports partial purchases", async function () {
    const { contract, companyA, companyB } = await deployFixture();
    await contract.allocateCredits(companyA.address, 100);
    await contract.connect(companyA).createListing(100, ethers.parseEther("0.01"));

    await contract.connect(companyB).purchaseListing(1, 40, { value: ethers.parseEther("0.4") });
    const listing = await contract.getListing(1);

    expect(listing.active).to.equal(true);
    expect(listing.remainingQuantity).to.equal(60);
    expect(await contract.balanceOf(companyA.address)).to.equal(60);
    expect(await contract.balanceOf(companyB.address)).to.equal(40);
  });

  it("prevents invalid purchases", async function () {
    const { contract, companyA, companyB, unverified } = await deployFixture();
    await contract.allocateCredits(companyA.address, 100);
    await contract.connect(companyA).createListing(50, ethers.parseEther("0.01"));

    await expect(contract.connect(companyA).purchaseListing(1, 1, { value: ethers.parseEther("0.01") })).to.be
      .revertedWith("SELF_PURCHASE");
    await expect(contract.connect(unverified).purchaseListing(1, 1, { value: ethers.parseEther("0.01") })).to.be
      .revertedWith("BUYER_NOT_VERIFIED");
    await expect(contract.connect(companyB).purchaseListing(1, 51, { value: ethers.parseEther("0.51") })).to.be
      .revertedWith("INSUFFICIENT_LISTING_QUANTITY");
    await expect(contract.connect(companyB).purchaseListing(1, 1, { value: ethers.parseEther("0.02") })).to.be
      .revertedWith("INCORRECT_PAYMENT");
  });

  it("cancels listings only by seller", async function () {
    const { contract, companyA, companyB } = await deployFixture();
    await contract.allocateCredits(companyA.address, 20);
    await contract.connect(companyA).createListing(20, ethers.parseEther("0.01"));

    await expect(contract.connect(companyB).cancelListing(1)).to.be.revertedWith("ONLY_SELLER");
    await expect(contract.connect(companyA).cancelListing(1)).to.emit(contract, "ListingCancelled");

    expect(await contract.lockedBalanceOf(companyA.address)).to.equal(0);
    expect(await contract.availableBalanceOf(companyA.address)).to.equal(20);
    await expect(contract.connect(companyA).cancelListing(1)).to.be.revertedWith("LISTING_NOT_ACTIVE");
  });
});
