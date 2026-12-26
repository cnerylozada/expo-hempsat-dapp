import { AppButton } from "@/components/shared/AppButton";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { IPhotoItem, usePhoto } from "@/providers/PhotoProvider";
import { CameraView, useCameraPermissions } from "expo-camera";
import { getInfoAsync } from "expo-file-system/legacy";
import { launchImageLibraryAsync } from "expo-image-picker";
import { usePermissions } from "expo-media-library";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  CircleCheck,
  CirclePlus,
  CircleX,
  Images,
  LockOpen,
} from "lucide-react-native";
import { useRef, useState } from "react";
import { Alert, Image, TouchableOpacity, View } from "react-native";

const GoBackButton = () => {
  const router = useRouter();
  return (
    <TouchableOpacity
      onPress={() => router.back()}
      className="absolute left-4 top-12 h-10 w-10 items-center justify-center rounded-full border border-border bg-background/75"
    >
      <Icon as={ArrowLeft} size="lg" color={"white"} />
    </TouchableOpacity>
  );
};

const GalleryButton = () => {
  const { addPhoto, params } = usePhoto();
  const router = useRouter();

  const onSelectImages = async () => {
    const result = await launchImageLibraryAsync({
      mediaTypes: "images",
      allowsMultipleSelection: true,
      selectionLimit: params?.max_files,
      quality: 0.7,
    });
    if (!result.canceled) {
      result.assets.forEach((_) =>
        addPhoto({
          uri: _.uri,
          fileSizeInMB: _.fileSize ? _.fileSize / (1024 * 1024) : 0,
          width: _.width,
          height: _.height,
        }),
      );
      router.back();
    }
  };

  return (
    <View className="absolute left-4 bottom-20">
      <TouchableOpacity
        onPress={onSelectImages}
        className="h-12 w-12 items-center justify-center rounded-full border border-border bg-background/75"
      >
        <Icon as={Images} size="lg" color={"white"} />
      </TouchableOpacity>
    </View>
  );
};

const ShutterButton = ({
  onTakePhoto,
}: {
  onTakePhoto: () => Promise<void>;
}) => {
  return (
    <View className="absolute bottom-20 left-1/2 -translate-x-1/2">
      <TouchableOpacity
        onPress={onTakePhoto}
        className="h-12 w-12 items-center justify-center rounded-full border border-border bg-background/75"
      >
        <Icon as={CirclePlus} size="xl" color={"white"} />
      </TouchableOpacity>
    </View>
  );
};

const ConfirmPhotoButton = ({ photoTaken }: { photoTaken: IPhotoItem }) => {
  const { addPhoto } = usePhoto();
  const router = useRouter();

  return (
    <View className="absolute bottom-20 left-0 right-0 items-center">
      <TouchableOpacity
        onPress={() => {
          addPhoto(photoTaken);
          router.back();
        }}
        className="h-12 w-12 items-center justify-center rounded-full border border-border bg-background/75"
      >
        <Icon as={CircleCheck} size="xl" color={"white"} />
      </TouchableOpacity>
    </View>
  );
};

const DiscardPhotoButton = ({ onPress }: { onPress: () => void }) => {
  return (
    <View className="absolute bottom-20 right-4 items-center">
      <TouchableOpacity
        onPress={onPress}
        className="h-12 w-12 items-center justify-center rounded-full border border-border bg-background/75"
      >
        <Icon as={CircleX} size="xl" color={"white"} />
      </TouchableOpacity>
    </View>
  );
};

export default function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [galleryPermissionResponse, requestGalleryPermission] =
    usePermissions();

  const onRequestAccess = async () => {
    const { status: cameraPermissionStatus } = await requestCameraPermission();
    if (cameraPermissionStatus !== "granted") {
      Alert.alert(
        "Camera access denied",
        "Please enable camera access in your device settings to take photos.",
      );
      return;
    }

    const { status: galleryPermissionStatus } =
      await requestGalleryPermission();
    if (galleryPermissionStatus !== "granted") {
      Alert.alert(
        "Gallery access denied",
        "Please enable photo library access in your device settings to select images.",
      );
      return;
    }
  };

  const [photoTaken, setPhotoTaken] = useState<IPhotoItem | null>(null);

  const onTakePhoto = async () => {
    if (!cameraRef.current) return;

    const photo = await cameraRef.current.takePictureAsync({
      quality: 0.7,
    });

    const info = await getInfoAsync(photo.uri);
    setPhotoTaken({
      uri: photo.uri,
      fileSizeInMB: info.exists ? info.size / (1024 * 1024) : 0,
      width: photo.width,
      height: photo.height,
    });
  };

  if (!cameraPermission || !galleryPermissionResponse) {
    return <View />;
  }

  if (!cameraPermission?.granted || !galleryPermissionResponse?.granted) {
    return (
      <View className="flex-1 justify-center">
        <View className="p-3 border rounded-md dark:border-border-info-dark">
          <Text className="mb-2">
            We need your permission to access your camera and gallery
          </Text>
          <AppButton
            onPress={onRequestAccess}
            text="Grant permission"
            icon={LockOpen}
          />
        </View>
      </View>
    );
  }

  if (photoTaken) {
    return (
      <View className="flex-1">
        <Image source={{ uri: photoTaken.uri }} className="flex-1" />
        <GoBackButton />
        <ConfirmPhotoButton photoTaken={photoTaken} />
        <DiscardPhotoButton
          onPress={() => {
            setPhotoTaken(null);
          }}
        />
      </View>
    );
  }

  return (
    <View className="flex-1">
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing={"back"}>
        <GoBackButton />
        <GalleryButton />
        <ShutterButton onTakePhoto={onTakePhoto} />
      </CameraView>
    </View>
  );
}
