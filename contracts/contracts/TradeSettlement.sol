// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";

contract TradeSettlement is AccessControl, ReentrancyGuard, Pausable, EIP712 {
    using SafeERC20 for IERC20;
    using ECDSA for bytes32;

    bytes32 public constant SETTLER_ROLE = keccak256("SETTLER_ROLE");

    IERC20 public immutable energyToken;
    address public treasury;
    uint256 public feeBasisPoints; // e.g. 50 = 0.5%

    mapping(address => mapping(uint256 => bool)) public usedNonces;
    mapping(bytes32 => uint256) public escrowedAmount; // orderHash => amount locked

    error OrderExpired();
    error InvalidSignature();
    error NonceAlreadyUsed();
    error InsufficientEscrow();
    error InvalidFee();

    event OrderEscrowed(address indexed seller, bytes32 indexed orderHash, uint256 amount);
    event TradeSettled(address indexed buyer, address indexed seller, uint256 amount, uint256 price, bytes32 orderHash);
    event OrderCancelled(bytes32 indexed orderHash, address indexed seller);
    event EmergencyPaused(address indexed by);

    constructor(address _energyToken, address _treasury, uint256 _feeBps)
        EIP712("TradeSettlement", "1")
    {
        require(_feeBps <= 1000, "fee too high"); // max 10%
        energyToken = IERC20(_energyToken);
        treasury = _treasury;
        feeBasisPoints = _feeBps;
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(SETTLER_ROLE, msg.sender);
    }

    // EIP-712 typed struct for signed orders
    bytes32 private constant ORDER_TYPEHASH = keccak256(
        "Order(address seller,uint256 amount,uint256 price,uint256 nonce,uint256 deadline)"
    );

    struct Order {
        address seller;
        uint256 amount;
        uint256 price;
        uint256 nonce;
        uint256 deadline;
    }

    function _hashOrder(Order calldata order) internal view returns (bytes32) {
        return _hashTypedDataV4(
            keccak256(abi.encode(
                ORDER_TYPEHASH,
                order.seller,
                order.amount,
                order.price,
                order.nonce,
                order.deadline
            ))
        );
    }

    // Seller signs an order off-chain, calls this to lock tokens in escrow
    function escrowOrder(Order calldata order, bytes calldata signature) external nonReentrant whenNotPaused {
        if (block.timestamp > order.deadline) revert OrderExpired();
        if (usedNonces[order.seller][order.nonce]) revert NonceAlreadyUsed();

        bytes32 digest = _hashOrder(order);
        address signer = digest.recover(signature);
        if (signer != order.seller) revert InvalidSignature();

        usedNonces[order.seller][order.nonce] = true;
        escrowedAmount[digest] = order.amount;

        energyToken.safeTransferFrom(order.seller, address(this), order.amount);

        emit OrderEscrowed(order.seller, digest, order.amount);
    }

    // Called by the backend (SETTLER_ROLE) once matching engine finds a buyer
    function settleTrade(
        Order calldata order,
        address buyer
    ) external nonReentrant whenNotPaused onlyRole(SETTLER_ROLE) {
        bytes32 digest = _hashOrder(order);
        uint256 amount = escrowedAmount[digest];
        if (amount == 0) revert InsufficientEscrow();

        escrowedAmount[digest] = 0;

        uint256 fee = (amount * feeBasisPoints) / 10000;
        uint256 buyerAmount = amount - fee;

        energyToken.safeTransfer(buyer, buyerAmount);
        if (fee > 0) {
            energyToken.safeTransfer(treasury, fee);
        }

        emit TradeSettled(buyer, order.seller, amount, order.price, digest);
    }

    // Seller can cancel and reclaim escrowed tokens before settlement
    function cancelOrder(Order calldata order) external nonReentrant {
        require(msg.sender == order.seller, "not seller");
        bytes32 digest = _hashOrder(order);
        uint256 amount = escrowedAmount[digest];
        if (amount == 0) revert InsufficientEscrow();

        escrowedAmount[digest] = 0;
        energyToken.safeTransfer(order.seller, amount);

        emit OrderCancelled(digest, order.seller);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
        emit EmergencyPaused(msg.sender);
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    function setTreasury(address _treasury) external onlyRole(DEFAULT_ADMIN_ROLE) {
        treasury = _treasury;
    }

    function setFee(uint256 _feeBps) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (_feeBps > 1000) revert InvalidFee();
        feeBasisPoints = _feeBps;
    }
}