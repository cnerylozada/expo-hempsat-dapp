import { useAuthedMutation } from "@/components/authedRequests";
import { FarmBoundaryField } from "@/components/farms/register-farm/FarmBoundaryField";
import { FarmLocationField } from "@/components/farms/register-farm/FarmLocationField";
import {
  MAX_TITLE_DEED_PHOTOS,
  registerFarmSchema,
} from "@/components/farms/register-farm/schemas";
import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { useCameraPhotos } from "@/components/shared/hooks";
import { PhotoListField } from "@/components/shared/PhotoListField";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { usePhoto } from "@/providers/PhotoProvider";
import { registerFarm } from "@/server/farms";
import { CreateFarmInput } from "@/server/models/farms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { Save } from "lucide-react-native";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CreateFarm() {
  const { token } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { bottom } = useSafeAreaInsets();
  const { clearPhotoList } = usePhoto();

  const {
    control,
    handleSubmit,
    formState: { errors },
    getValues,
    setValue,
    reset,
    watch,
  } = useForm<CreateFarmInput>({
    resolver: zodResolver(registerFarmSchema),
    mode: "all",
    defaultValues: {
      name: "",
      titleDeedPhotoList: [],
      location: undefined,
      boundaries: [],
    },
  });

  console.log("watch", watch());
  console.log("errors", errors);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "titleDeedPhotoList",
  });

  useCameraPhotos({
    maxPhotos: MAX_TITLE_DEED_PHOTOS,
    getPhotoCount: () => getValues("titleDeedPhotoList").length,
    onAddPhotos: append,
  });

  const mutation = useAuthedMutation({
    mutationFn: (data: CreateFarmInput) => registerFarm(token, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.farms.myFarms });
      reset();
      clearPhotoList();
      router.back();
    },
  });

  const onSubmit = (data: CreateFarmInput) => {
    mutation.mutate(data);
  };

  return (
    <ScreenLayout>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: bottom }}
      >
        <View className="gap-6">
          <Controller
            control={control}
            name="name"
            render={({ field: { value, onChange, onBlur } }) => (
              <AppTextInput
                label="Farm name"
                placeholder="e.g. Green Valley Farm"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                errorMessage={errors.name?.message}
              />
            )}
          />

          <PhotoListField
            label="Upload photos of title deeds"
            photoList={fields}
            maxPhotos={MAX_TITLE_DEED_PHOTOS}
            errors={errors.titleDeedPhotoList}
            onRemovePhoto={remove}
          />

          <FarmLocationField
            value={getValues("location")}
            onChange={(coords) =>
              setValue("location", coords, { shouldValidate: true })
            }
            errorMessage={errors.location?.message}
          />

          <Controller
            control={control}
            name="boundaries"
            render={({ field: { value, onChange } }) => (
              <FarmBoundaryField
                boundaries={value}
                onChange={onChange}
                errorMessage={errors.boundaries?.message}
              />
            )}
          />

          {mutation.isError && (
            <StatusBanner
              theme="error"
              title="Something went wrong"
              description={mutation.error.message}
            />
          )}

          <AppButton
            text="Save"
            icon={Save}
            onPress={handleSubmit(onSubmit)}
            loading={mutation.isPending}
          />
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}
