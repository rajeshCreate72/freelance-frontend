import { apiCall } from "@/api";
import type { SignedWalletMessage, WalletNonceResponse } from "@/types/shared/wallet";

export function requestWalletNonce(walletAddress: string, token: string) {
  return apiCall<WalletNonceResponse>("/wallet/nonce", {
    method: "POST",
    token,
    body: { wallet_address: walletAddress },
  });
}

export function verifyWallet(message: SignedWalletMessage, token: string) {
  return apiCall<{ verified: boolean }>("/wallet/verify", {
    method: "POST",
    token,
    body: {
      wallet_address: message.walletAddress,
      message: message.message,
      signature: message.signature,
    },
  });
}
