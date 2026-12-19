import { StatusBanner } from "@/components/shared/StatusBanner";

// Shown on a record whose data matches the hash recorded on chain.
export function VerifiedOnChainBanner() {
  return (
    <StatusBanner
      theme="success"
      title="Verified on the blockchain"
      description="Details and photos match the blockchain record. Anyone can trust them."
    />
  );
}
