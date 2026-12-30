import { throwIfNotOk } from "@/server/http";
import type { CreateCoverCropsInput } from "@/server/models/practices_type/cover_crops";
import { appendPhotos, toRequestDate } from "@/server/utils";

export const registerCoverCropsPracticeInArea = async (
  token: string | null,
  areaId: string,
  requestBody: CreateCoverCropsInput,
) => {
  const { species } = requestBody;
  const formData = new FormData();
  formData.append("crop", requestBody.crop);
  if (requestBody.plantedAt) {
    formData.append("plantedAt", toRequestDate(requestBody.plantedAt));
  }
  formData.append("startedAt", toRequestDate(requestBody.startedAt));
  formData.append("species", JSON.stringify(species));
  if (
    (species.includes("other_legume") || species.includes("other")) &&
    requestBody.speciesOther
  ) {
    formData.append("speciesOther", requestBody.speciesOther);
  }
  formData.append("sowingPattern", requestBody.sowingPattern);
  formData.append("coverage", requestBody.coverage);
  if (requestBody.tillage) {
    formData.append("tillage", JSON.stringify(requestBody.tillage));
  }
  if (requestBody.fertilizer) {
    const { fertilizer } = requestBody;
    formData.append(
      "fertilizer",
      JSON.stringify({
        ...fertilizer,
        other: fertilizer.type === "other" ? fertilizer.other : undefined,
      }),
    );
  }
  if (requestBody.burning) {
    const { burning } = requestBody;
    formData.append(
      "burning",
      JSON.stringify({
        ...burning,
        other: burning.material === "other" ? burning.other : undefined,
      }),
    );
  }

  appendPhotos(formData, "photoList", requestBody.photoList, "cover-crops");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/practices/${areaId}/cover-crops`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);
};
