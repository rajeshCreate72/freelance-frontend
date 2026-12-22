import { Buffer } from "buffer";
import { PublicKey, type AccountInfo } from "@solana/web3.js";

const escrowProgramId = process.env.NEXT_PUBLIC_SOLANA_PROGRAM_ID;
if (!escrowProgramId) {
  throw new Error("NEXT_PUBLIC_SOLANA_PROGRAM_ID is not configured");
}

export const ESCROW_PROGRAM_ID = new PublicKey(escrowProgramId);

const ESCROW_ACCOUNT_DISCRIMINATOR = Buffer.from([
  19, 90, 148, 111, 55, 130, 229, 108,
]);
const ESCROW_ACCOUNT_SIZE = 121;
const ESCROW_CLIENT_OFFSET = 8;
const ESCROW_STATUS_OFFSET = 80;
const ESCROW_JOB_ID_OFFSET = 113;

export const ESCROW_STATUSES = [
  "Funded",
  "Accepted",
  "Released",
  "Completed",
  "Cancelled",
  "Pending",
] as const;

export type EscrowStatus = (typeof ESCROW_STATUSES)[number];

export type DecodedEscrowState = {
  client: PublicKey;
  freelancer: PublicKey;
  amount: bigint;
  status: EscrowStatus;
  deadline: bigint;
  gracePeriod: bigint;
  reviewWindow: bigint;
  completedAt: bigint;
  jobId: bigint;
};

export type EscrowStatusRead =
  | { kind: "loading" }
  | { kind: "wallet-disconnected" }
  | { kind: "uninitialized" }
  | { kind: "ready"; status: EscrowStatus; address: string; state: DecodedEscrowState }
  | { kind: "error"; message: string };

export function encodeJobIdLE(jobId: string): Buffer {
  if (!/^\d+$/.test(jobId)) {
    throw new Error("Invalid Solana job ID");
  }

  let remaining = BigInt(jobId);
  const bytes = Buffer.alloc(8);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number(remaining & BigInt(255));
    remaining >>= BigInt(8);
  }
  if (remaining !== BigInt(0)) {
    throw new Error("Solana job ID is out of range");
  }
  return bytes;
}

export function deriveEscrowAddress(
  client: PublicKey,
  jobId: string,
): PublicKey {
  const [address] = PublicKey.findProgramAddressSync(
    [Buffer.from("escrow"), client.toBuffer(), encodeJobIdLE(jobId)],
    ESCROW_PROGRAM_ID,
  );
  return address;
}

export async function anchorInstructionDiscriminator(name: string): Promise<Buffer> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`global:${name}`),
  );
  return Buffer.from(digest).subarray(0, 8);
}

function readU64LE(data: Buffer, offset: number): bigint {
  let value = BigInt(0);
  for (let i = 7; i >= 0; i--) {
    value = value * BigInt(256) + BigInt(data[offset + i]);
  }
  return value;
}

function readI64LE(data: Buffer, offset: number): bigint {
  return data.readBigInt64LE(offset);
}

export function decodeEscrowState(
  account: AccountInfo<Buffer>,
  expectedClient: PublicKey,
  expectedJobId: string,
): DecodedEscrowState {
  if (!account.owner.equals(ESCROW_PROGRAM_ID)) {
    throw new Error("Escrow account is owned by a different program");
  }

  const data = account.data;
  if (data.length < ESCROW_ACCOUNT_SIZE) {
    throw new Error("Escrow account data is too short");
  }
  if (!data.subarray(0, 8).equals(ESCROW_ACCOUNT_DISCRIMINATOR)) {
    throw new Error("Account is not an EscrowState account");
  }
  if (
    !data
      .subarray(ESCROW_CLIENT_OFFSET, ESCROW_CLIENT_OFFSET + 32)
      .equals(expectedClient.toBuffer())
  ) {
    throw new Error("Escrow belongs to a different client wallet");
  }
  if (readU64LE(data, ESCROW_JOB_ID_OFFSET).toString() !== expectedJobId) {
    throw new Error("Escrow Solana job ID does not match this job");
  }

  const status = ESCROW_STATUSES[data[ESCROW_STATUS_OFFSET]];
  if (!status) {
    throw new Error("Escrow contains an unknown status");
  }
  return {
    client: new PublicKey(data.subarray(8, 40)),
    freelancer: new PublicKey(data.subarray(40, 72)),
    amount: readU64LE(data, 72),
    status,
    deadline: readI64LE(data, 81),
    gracePeriod: readI64LE(data, 89),
    reviewWindow: readI64LE(data, 97),
    completedAt: readI64LE(data, 105),
    jobId: readU64LE(data, ESCROW_JOB_ID_OFFSET),
  };
}

export function decodeEscrowStatus(
  account: AccountInfo<Buffer>,
  expectedClient: PublicKey,
  expectedJobId: string,
): EscrowStatus {
  return decodeEscrowState(account, expectedClient, expectedJobId).status;
}
