import { appChain, smartAccountOptions, thirdwebClient } from "@/libs/thirdweb";
import { IPhotoItem, usePhoto } from "@/providers/PhotoProvider";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import type { PreparedTransaction } from "thirdweb";
import { useAdminWallet } from "thirdweb/react";
import {
  bundleUserOp,
  ENTRYPOINT_ADDRESS_v0_7,
  prepareUserOp,
  signUserOp,
  waitForUserOpReceipt,
} from "thirdweb/wallets/smart";

export type UseCameraPhotosOptions = {
  maxPhotos: number;
  // A getter rather than a number: it runs inside the focus callback, so it
  // must read the form's current value, not the one from the last render.
  getPhotoCount: () => number;
  onAddPhotos: (photoList: IPhotoItem[]) => void;
};

// The camera route is a separate screen, so photos come back through
// PhotoProvider. This tells the camera how many it may take, and on
// returning to the form moves them in (up to maxPhotos) and empties the list.
export function useCameraPhotos({
  maxPhotos,
  getPhotoCount,
  onAddPhotos,
}: UseCameraPhotosOptions) {
  const { onSetParams, photoList, clearPhotoList } = usePhoto();

  useEffect(() => {
    onSetParams({ max_files: maxPhotos });
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (photoList.length > 0) {
        const remaining = maxPhotos - getPhotoCount();
        onAddPhotos(photoList.slice(0, remaining));
        clearPhotoList();
      }
    }, [photoList]),
  );
}

export type UserOpStep = "building" | "signing" | "sending" | "confirming";

// Builds a userOp for the given transactions, signs it with the admin wallet
// and sends it to the bundler ourselves, instead of letting the smart wallet
// do it, so the screen can show each step. Without sponsorship the smart
// account pays its own gas. Resolves with the transaction hash once the
// userOp is on chain; throws on any failure, leaving `userOpStep` on the one that
// failed.
export function useSendUserOp() {
  // With accountAbstraction on, the admin wallet is the personal wallet that
  // signs the smart account's userOps.
  const adminAccount = useAdminWallet()?.getAccount();
  const [userOpStep, setUserOpStep] = useState<UserOpStep | null>(null);

  const sendUserOp = async (transactions: PreparedTransaction[]) => {
    if (!adminAccount) throw new Error("Your wallet is not connected");

    // 1. Nonce, initCode (if the account isn't deployed yet), callData, gas.
    setUserOpStep("building");
    const unsignedUserOp = await prepareUserOp({
      client: thirdwebClient,
      adminAccount,
      smartWalletOptions: smartAccountOptions,
      transactions,
    });

    // 2. The admin wallet signs the userOp hash.
    setUserOpStep("signing");
    const signedUserOp = await signUserOp({
      client: thirdwebClient,
      adminAccount,
      chain: appChain,
      entrypointAddress: ENTRYPOINT_ADDRESS_v0_7,
      userOp: unsignedUserOp,
    });

    // 3. The bundler puts it on chain.
    setUserOpStep("sending");
    const userOpHash = await bundleUserOp({
      userOp: signedUserOp,
      options: {
        client: thirdwebClient,
        chain: appChain,
        entrypointAddress: ENTRYPOINT_ADDRESS_v0_7,
      },
    });

    // 4. Wait until it is mined.
    setUserOpStep("confirming");
    const receipt = await waitForUserOpReceipt({
      client: thirdwebClient,
      chain: appChain,
      entrypointAddress: ENTRYPOINT_ADDRESS_v0_7,
      userOpHash,
    });
    return receipt.transactionHash;
  };

  return { sendUserOp, userOpStep, resetUserOpStep: () => setUserOpStep(null) };
}
