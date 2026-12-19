import { createThirdwebClient } from "thirdweb";
import { sepolia } from "thirdweb/chains";
import type { SmartWalletOptions } from "thirdweb/wallets";
import { inAppWallet } from "thirdweb/wallets/in-app";
import { DEFAULT_ACCOUNT_FACTORY_V0_7 } from "thirdweb/wallets/smart";

const clientId = process.env.EXPO_PUBLIC_THIRDWEB_CLIENT_ID!;

if (!clientId) {
  throw new Error(
    "Missing EXPO_PUBLIC_THIRDWEB_CLIENT_ID - make sure to set it in your .env file",
  );
}

export const thirdwebClient = createThirdwebClient({
  clientId,
});

export const thirdwebWallets = [
  inAppWallet({
    auth: {
      options: ["google"],
    },
  }),
];

export const appChain = sepolia;

export const smartAccountOptions: SmartWalletOptions = {
  chain: appChain,
  factoryAddress: DEFAULT_ACCOUNT_FACTORY_V0_7,
  sponsorGas: false,
};
