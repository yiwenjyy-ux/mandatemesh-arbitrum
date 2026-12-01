// Payment Mandate + x402 payment primitives.
//
// Flow:
//   1. Seller publishes payment terms (x402 `accepts` entry).
//   2. Buyer issues a signed Payment Mandate (EIP-712): who may be paid,
//      per-transaction cap, total cap, expiry, task scope. This is the
//      buyer's standing, bounded authorization (AP2-style mandate).
//   3. Per call, the buyer signs an EIP-3009 TransferWithAuthorization
//      (the x402 `exact` scheme payload) — gasless for the buyer.
//   4. The facilitator verifies BOTH signatures and the mandate caps,
//      settles on-chain, then writes a verifiable receipt to
//      ReceiptRegistry.
//
// The facilitator is a local implementation of the standard x402
// facilitator role (verify -> settle); it can be swapped for any hosted
// x402 facilitator without changing the mandate format.
import { keccak256, toBytes, stringToHex } from 'viem';

export const MANDATE_TYPES = {
  PaymentMandate: [
    { name: 'buyer', type: 'address' },
    { name: 'seller', type: 'address' },
    { name: 'token', type: 'address' },
    { name: 'perTxCap', type: 'uint256' },
    { name: 'totalCap', type: 'uint256' },
    { name: 'expiry', type: 'uint256' },
    { name: 'taskScope', type: 'bytes32' },
    { name: 'nonce', type: 'bytes32' },
  ],
};

export function mandateDomain(chainId, registryAddress) {
  return { name: 'MandateMesh Mandate', version: '1', chainId, verifyingContract: registryAddress };
}

export function mandateId(mandate) {
  return keccak256(toBytes(JSON.stringify(mandate, (_, v) => (typeof v === 'bigint' ? v.toString() : v))));
}

export function scopeHash(scope) {
  return keccak256(toBytes(scope));
}

/// x402 v2-style payment requirements for one paid endpoint.
export function paymentRequirements({ chainId, token, payTo, amount, mandateIdHex, taskId, tokenName = 'USD Coin', tokenVersion = '2' }) {
  return {
    scheme: 'exact',
    network: `eip155:${chainId}`,
    asset: token,
    amount: amount.toString(),
    payTo,
    maxTimeoutSeconds: 120,
    extra: { name: tokenName, version: tokenVersion, mandateId: mandateIdHex, taskId },
  };
}

export const TRANSFER_WITH_AUTHORIZATION_TYPES = {
  TransferWithAuthorization: [
    { name: 'from', type: 'address' },
    { name: 'to', type: 'address' },
    { name: 'value', type: 'uint256' },
    { name: 'validAfter', type: 'uint256' },
    { name: 'validBefore', type: 'uint256' },
    { name: 'nonce', type: 'bytes32' },
  ],
};

export function tokenDomain({ chainId, token, name = 'USD Coin', version = '2' }) {
  return { name, version, chainId, verifyingContract: token };
}

export function encodePaymentHeader(payload) {
  return Buffer.from(JSON.stringify(payload, (_, v) => (typeof v === 'bigint' ? v.toString() : v))).toString('base64');
}

export function decodePaymentHeader(header) {
  return JSON.parse(Buffer.from(header, 'base64').toString('utf8'));
}

export function taskIdOf(task) {
  return stringToHex(task, { size: 32 });
}
