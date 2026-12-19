import { appChain, thirdwebClient } from "@/libs/thirdweb";
import { getContract } from "thirdweb";
import { ENTRYPOINT_ADDRESS_v0_7 } from "thirdweb/wallets/smart";

// Stores the canonical hash of each record (traceability):
// function record(bytes32 recordId, bytes32 canonicalHash)
export const FARM_RECORDS_ADDRESS =
  "0x8adAFf7f1ef1ad44ff9E2582Bfd23d6cB5b535cD";

export const farmRecordsContract = getContract({
  client: thirdwebClient,
  chain: appChain,
  address: FARM_RECORDS_ADDRESS,
});

// The ERC-4337 v0.7 EntryPoint. Without sponsorship, each smart account pays
// its own gas: from its deposit here (balanceOf(account)), topped up from the
// account's own ETH balance when the deposit is short.
export const entryPointContract = getContract({
  client: thirdwebClient,
  chain: appChain,
  address: ENTRYPOINT_ADDRESS_v0_7,
});

// Each user has their own smart account address, so this is a function
// instead of a single instance.
export const getSmartAccountContract = (smartAccount: string) =>
  getContract({
    client: thirdwebClient,
    chain: appChain,
    address: smartAccount,
  });
