// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title CarbonChain
/// @notice Academic prototype contract for carbon-credit ownership and fixed-price trading.
contract CarbonChain {
    struct Listing {
        uint256 id;
        address seller;
        uint256 quantity;
        uint256 remainingQuantity;
        uint256 pricePerCredit;
        bool active;
        uint256 createdAt;
    }

    address public owner;
    uint256 public nextListingId = 1;
    uint256 public totalCreditsAllocated;
    uint256 public totalCreditsTraded;

    mapping(address => bool) public verifiedCompanyWallets;
    mapping(address => bool) public registeredCompanyWallets;
    mapping(address => uint256) private balances;
    mapping(address => uint256) private lockedBalances;
    mapping(uint256 => Listing) public listings;

    bool private locked;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event CompanyRegistered(address indexed wallet);
    event CompanyVerificationUpdated(address indexed wallet, bool verified);
    event CreditsAllocated(address indexed to, uint256 quantity);
    event CreditsListed(
        uint256 indexed listingId,
        address indexed seller,
        uint256 quantity,
        uint256 pricePerCredit
    );
    event CreditsPurchased(
        uint256 indexed listingId,
        address indexed buyer,
        address indexed seller,
        uint256 quantity,
        uint256 totalPrice
    );
    event ListingCancelled(uint256 indexed listingId, address indexed seller);
    event CreditsTransferred(address indexed from, address indexed to, uint256 quantity);

    modifier onlyOwner() {
        require(msg.sender == owner, "ONLY_OWNER");
        _;
    }

    modifier onlyVerifiedCompany() {
        require(verifiedCompanyWallets[msg.sender], "COMPANY_NOT_VERIFIED");
        _;
    }

    modifier nonReentrant() {
        require(!locked, "REENTRANCY");
        locked = true;
        _;
        locked = false;
    }

    constructor() {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "INVALID_ADDRESS");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function setCompanyVerification(address wallet, bool verified) external onlyOwner {
        require(wallet != address(0), "INVALID_ADDRESS");

        if (!registeredCompanyWallets[wallet]) {
            registeredCompanyWallets[wallet] = true;
            emit CompanyRegistered(wallet);
        }

        verifiedCompanyWallets[wallet] = verified;
        emit CompanyVerificationUpdated(wallet, verified);
    }

    function allocateCredits(address to, uint256 quantity) external onlyOwner {
        require(to != address(0), "INVALID_ADDRESS");
        require(quantity > 0, "ZERO_QUANTITY");
        require(verifiedCompanyWallets[to], "COMPANY_NOT_VERIFIED");

        balances[to] += quantity;
        totalCreditsAllocated += quantity;
        emit CreditsAllocated(to, quantity);
    }

    function balanceOf(address wallet) external view returns (uint256) {
        require(wallet != address(0), "INVALID_ADDRESS");
        return balances[wallet];
    }

    function lockedBalanceOf(address wallet) external view returns (uint256) {
        require(wallet != address(0), "INVALID_ADDRESS");
        return lockedBalances[wallet];
    }

    function availableBalanceOf(address wallet) public view returns (uint256) {
        require(wallet != address(0), "INVALID_ADDRESS");
        return balances[wallet] - lockedBalances[wallet];
    }

    function createListing(uint256 quantity, uint256 pricePerCredit)
        external
        onlyVerifiedCompany
        returns (uint256)
    {
        require(quantity > 0, "ZERO_QUANTITY");
        require(pricePerCredit > 0, "ZERO_PRICE");
        require(availableBalanceOf(msg.sender) >= quantity, "INSUFFICIENT_CREDITS");

        uint256 listingId = nextListingId++;
        lockedBalances[msg.sender] += quantity;
        listings[listingId] = Listing({
            id: listingId,
            seller: msg.sender,
            quantity: quantity,
            remainingQuantity: quantity,
            pricePerCredit: pricePerCredit,
            active: true,
            createdAt: block.timestamp
        });

        emit CreditsListed(listingId, msg.sender, quantity, pricePerCredit);
        return listingId;
    }

    function cancelListing(uint256 listingId) external {
        Listing storage listing = listings[listingId];
        require(listing.id != 0, "LISTING_NOT_FOUND");
        require(listing.active, "LISTING_NOT_ACTIVE");
        require(listing.seller == msg.sender, "ONLY_SELLER");

        listing.active = false;
        lockedBalances[msg.sender] -= listing.remainingQuantity;
        emit ListingCancelled(listingId, msg.sender);
    }

    function purchaseListing(uint256 listingId, uint256 quantity) external payable nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.id != 0, "LISTING_NOT_FOUND");
        require(listing.active, "LISTING_NOT_ACTIVE");
        require(quantity > 0, "ZERO_QUANTITY");
        require(quantity <= listing.remainingQuantity, "INSUFFICIENT_LISTING_QUANTITY");
        require(msg.sender != listing.seller, "SELF_PURCHASE");
        require(verifiedCompanyWallets[msg.sender], "BUYER_NOT_VERIFIED");
        require(verifiedCompanyWallets[listing.seller], "SELLER_NOT_VERIFIED");
        require(availableSellerCredits(listing.seller, listing.remainingQuantity) >= quantity, "INSUFFICIENT_CREDITS");

        uint256 totalPrice = listing.pricePerCredit * quantity;
        require(msg.value == totalPrice, "INCORRECT_PAYMENT");

        listing.remainingQuantity -= quantity;
        if (listing.remainingQuantity == 0) {
            listing.active = false;
        }

        lockedBalances[listing.seller] -= quantity;
        balances[listing.seller] -= quantity;
        balances[msg.sender] += quantity;
        totalCreditsTraded += quantity;

        (bool paid, ) = payable(listing.seller).call{value: msg.value}("");
        require(paid, "PAYMENT_FAILED");

        emit CreditsTransferred(listing.seller, msg.sender, quantity);
        emit CreditsPurchased(listingId, msg.sender, listing.seller, quantity, totalPrice);
    }

    function getListing(uint256 listingId) external view returns (Listing memory) {
        require(listings[listingId].id != 0, "LISTING_NOT_FOUND");
        return listings[listingId];
    }

    function availableSellerCredits(address seller, uint256 currentListingRemaining) private view returns (uint256) {
        return balances[seller] - lockedBalances[seller] + currentListingRemaining;
    }
}
