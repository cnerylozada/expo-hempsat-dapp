import { useAuthedQuery } from "@/components/authedRequests";
import { IdentityCardSheet } from "@/components/identification/IdentityCardSheet";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import { InfoCard } from "@/components/shared/InfoCard";
import { InstructionsCard } from "@/components/shared/InstructionsCard";
import type { ReasonRowProps } from "@/components/shared/ReasonRow";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { BottomSheet, BottomSheetRef } from "@/components/ui/bottomsheet";
import { queryKeys } from "@/libs/queryKeys";
import {
  appChain,
  smartAccountOptions,
  thirdwebClient,
  thirdwebWallets,
} from "@/libs/thirdweb";
import { useAuth } from "@/providers/AuthProvider";
import { getMyUser } from "@/server/users";
import { Link } from "expo-router";
import {
  CreditCard,
  Fingerprint,
  Key,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import {
  ConnectButton,
  useActiveAccount,
  useActiveWallet,
} from "thirdweb/react";
import { getUserEmail } from "thirdweb/wallets/in-app";

// Why we ask for identity verification.
const KYC_REASONS: ReasonRowProps[] = [
  {
    icon: ShieldCheck,
    title: "Compliance",
    description:
      "Hemp farming is regulated — verifying who's behind each farm keeps the whole network compliant.",
  },
  {
    icon: Fingerprint,
    title: "Trust",
    description:
      "Buyers and partners can trust that every registered farm is tied to a real, verified person.",
  },
  {
    icon: Key,
    title: "Access",
    description:
      "Verification unlocks farm registration and the blockchain certificates tied to your wallet.",
  },
];

const WalletAccount = () => {
  const wallet = useActiveWallet();
  const account = useActiveAccount();

  const { onSignOut } = useAuth();
  const [email, setEmail] = useState<string | undefined>();

  useEffect(() => {
    if (wallet && wallet.id === "inApp") {
      getUserEmail({ client: thirdwebClient }).then(setEmail);
    }
  }, [wallet]);

  return wallet && account ? (
    <View className="gap-6">
      <ConnectButton
        client={thirdwebClient}
        theme="dark"
        wallets={thirdwebWallets}
        chain={appChain}
        accountAbstraction={smartAccountOptions}
        onDisconnect={async () => {
          await onSignOut();
        }}
      />

      {email && <InfoCard icon={Mail} label={email} />}
    </View>
  ) : (
    <ConnectButton
      client={thirdwebClient}
      theme="dark"
      chain={appChain}
      accountAbstraction={smartAccountOptions}
    />
  );
};

export default function DashboardScreen() {
  const { token } = useAuth();
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const { data, isLoading, isError, error, refetch, isRefetching } =
    useAuthedQuery(queryKeys.users.myUser, () => getMyUser(token));

  if (isLoading || isRefetching) return <LoadingScreen />;

  return (
    // Context provider only — renders no view of its own, so the trigger and
    // the sheet can live in different parts of the tree and still share state.
    <BottomSheet ref={bottomSheetRef}>
      <ScreenLayout>
        <View className="gap-y-6">
          <WalletAccount />

          {isError && (
            <StatusBanner
              theme="error"
              title="Something went wrong"
              description={error.message}
              action={{
                icon: RefreshCw,
                label: isRefetching ? "Retrying..." : "Retry",
                onPress: () => refetch(),
              }}
            />
          )}

          {!isError &&
            (data?.inquiryId ? (
              <InfoCard
                icon={CreditCard}
                label="View my ID"
                onPress={() => bottomSheetRef.current?.open()}
              />
            ) : (
              <View className="gap-3">
                <InstructionsCard
                  title="Why we ask for identity verification"
                  items={KYC_REASONS}
                />

                <Link
                  href={"/(drawer)/dashboard/identification/validate-id-card"}
                  asChild
                >
                  <AppButton
                    text="Please identify yourself"
                    icon={Fingerprint}
                  />
                </Link>
              </View>
            ))}
        </View>
      </ScreenLayout>

      {!isError && data?.inquiryId && (
        <IdentityCardSheet
          user={data}
          onClose={() => bottomSheetRef.current?.close()}
        />
      )}
    </BottomSheet>
  );
}
