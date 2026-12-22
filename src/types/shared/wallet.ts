export type WalletNonceResponse = {
  wallet_address: string;
  nonce: string;
  expires_at: string;
  message: string;
};

export type SignedWalletMessage = {
  walletAddress: string;
  message: string;
  signature: string;
};

export type WalletNetworkStatus = "checking" | "devnet" | "other" | "error";
