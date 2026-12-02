import { StatusBanner } from "@/components/shared/StatusBanner";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { appChain, thirdwebClient, thirdwebWallets } from "@/libs/thirdweb";
import { useAuth } from "@/providers/AuthProvider";
import { Leaf, LogIn, RefreshCw } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { ConnectButton, useActiveAccount } from "thirdweb/react";
import type { Account } from "thirdweb/wallets";

export default function LoginScreen() {
  const account = useActiveAccount();
  const { isAuthenticated, onSignIn } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  const handleSignIn = async (signerAccount: Account) => {
    setError(null);
    setIsSigning(true);
    try {
      const deadline = Math.floor(Date.now() / 1000) + 60;
      const message = `com.cnerylozada.hempsat_deadline:${deadline}`;
      const signature = await signerAccount.signMessage({ message });
      await onSignIn(signerAccount.address, message, signature);
    } catch (err) {
      console.error("LoginScreen sign-in error...", err);
      setError(`${(err as Error).message}. Please retry.`);
    } finally {
      setIsSigning(false);
    }
  };

  return (
    <View className="flex-1 justify-center gap-4 px-6">
      {error && (
        <StatusBanner
          theme="error"
          title="Sign-in failed"
          description={error}
          action={
            account
              ? {
                  icon: RefreshCw,
                  label: isSigning ? "Signing in..." : "Retry",
                  onPress: () => !isSigning && handleSignIn(account),
                }
              : undefined
          }
        />
      )}

      {!error && account && !isAuthenticated && (
        <StatusBanner
          theme="warning"
          title="Wallet connected"
          description="Sign in to continue."
          action={{
            icon: LogIn,
            label: isSigning ? "Signing in..." : "Sign in",
            onPress: () => !isSigning && handleSignIn(account),
          }}
        />
      )}

      <Box className="gap-6 rounded-2xl border border-border bg-card p-6">
        <Box className="items-center gap-3">
          <Box className="h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <Icon as={Leaf} size={28} className="text-primary-foreground" />
          </Box>

          <Box className="items-center gap-1">
            <Text size="2xl" bold className="text-foreground">
              Welcome Back!
            </Text>
            <Text size="sm" className="text-center text-muted-foreground">
              Register your farm, map your fields and record regenerative
              practices like mulching, signed with your wallet.
            </Text>
          </Box>
        </Box>

        <Box className="items-center">
          <ConnectButton
            client={thirdwebClient}
            theme="dark"
            wallets={thirdwebWallets}
            chain={appChain}
            autoConnect={false}
            onConnect={(activeWallet) => {
              const signerAccount = activeWallet.getAccount();
              if (signerAccount) handleSignIn(signerAccount);
            }}
          />
        </Box>
      </Box>
    </View>
  );
}
