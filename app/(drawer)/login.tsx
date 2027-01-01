import { LoadingScreen } from "@/components/LoadingScreen";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import {
  appChain,
  smartAccountOptions,
  thirdwebClient,
  thirdwebWallets,
} from "@/libs/thirdweb";
import { useAuth } from "@/providers/AuthProvider";
import { Leaf } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { ConnectButton, useDisconnect } from "thirdweb/react";
import type { Wallet } from "thirdweb/wallets";

export default function LoginScreen() {
  const { disconnect } = useDisconnect();
  const { onSignIn } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  const handleSignIn = async (activeWallet: Wallet) => {
    setError(null);
    setIsSigning(true);
    try {
      const smartAccount = activeWallet.getAccount();
      const signerAccount = activeWallet.getAdminAccount?.();
      if (!smartAccount || !signerAccount) {
        throw new Error("Smart account not available");
      }
      const deadline = Math.floor(Date.now() / 1000) + 60;
      const message = `HempSat sign in\ndeadline:${deadline}`;
      const signature = await signerAccount.signMessage({ message });

      await onSignIn(
        signerAccount.address,
        smartAccount.address,
        message,
        signature,
      );
    } catch (err) {
      disconnect(activeWallet);
      setError(
        `We couldn't sign you in: ${(err as Error).message}. Please try again.`,
      );
    } finally {
      setIsSigning(false);
    }
  };

  if (isSigning) return <LoadingScreen />;

  return (
    <View className="flex-1 justify-center gap-6 px-6">
      {error && (
        <StatusBanner
          theme="error"
          title="Sign-in failed"
          description={error}
        />
      )}

      <Box className="gap-4 rounded-2xl border border-border bg-card p-4">
        <Box className="items-center gap-3">
          <Box className="h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <Icon as={Leaf} size="xl" className="text-primary-foreground" />
          </Box>

          <Box className="items-center gap-1">
            <Text size="2xl" bold className="text-foreground">
              Welcome to hempsat
            </Text>
            <Text size="sm" className="text-center text-muted-foreground">
              Register your farm, map your areas and keep a trusted record of
              how you care for your soil.
            </Text>
          </Box>
        </Box>

        <Box className="items-center">
          <ConnectButton
            client={thirdwebClient}
            theme="dark"
            wallets={thirdwebWallets}
            chain={appChain}
            accountAbstraction={smartAccountOptions}
            autoConnect={false}
            connectButton={{ label: "Continue with Google" }}
            onConnect={handleSignIn}
          />
        </Box>
      </Box>
    </View>
  );
}
