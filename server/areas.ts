import { throwIfNotOk } from "@/server/http";
import {
  CreateAreaInput,
  IAreaSummary,
  IDetailArea,
  IRawAreaSummary,
  IRawDetailArea,
} from "@/server/models/areas";
import { verifyRowOnChain } from "@/server/traceability";
import { appendPhotos, toDetailArea } from "@/server/utils";

export const getAreaListByFarmId = async (
  token: string | null,
  farmId: string,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/areas/${farmId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawAreaList: IRawAreaSummary[] = await response.json();
  const areaList: IAreaSummary[] = rawAreaList.map((rawArea) => ({
    ...rawArea,
    createdAt: new Date(rawArea.created_at),
  }));

  return areaList;
};

// isVerified: the area's current hash, including the stored photos' hashes,
// matches the one the farmer's smart account recorded on chain.
export const getAreaById = async (
  token: string | null,
  farmId: string,
  areaId: string,
  smartAccount: string | undefined,
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/areas/${farmId}/${areaId}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawArea: IRawDetailArea & { photoList: string[] } =
    await response.json();
  const area: IDetailArea & { photoList: string[] } = {
    ...toDetailArea(rawArea),
    photoList: rawArea.photoList,
  };

  const isVerified = await verifyRowOnChain(
    smartAccount,
    "areas",
    area,
    area.photoList,
  );

  return { ...area, isVerified };
};

export const registerAreaInFarm = async (
  token: string | null,
  farmId: string,
  requestBody: CreateAreaInput,
) => {
  const formData = new FormData();
  formData.append("name", requestBody.name);
  formData.append("description", requestBody.description);
  formData.append("crop", requestBody.crop);
  formData.append(
    "monthsUnderPractice",
    String(
      requestBody.yearsUnderPractice * 12 + requestBody.monthsUnderPractice,
    ),
  );
  formData.append("tillageTimes", String(requestBody.tillageTimes));
  // Only sent when the soil is worked at all; a stale answer is dropped.
  if (requestBody.tillageTimes > 0 && requestBody.tillageArea)
    formData.append("tillageArea", requestBody.tillageArea);
  formData.append("residueManagement", requestBody.residueManagement);
  formData.append("addedAmendments", String(requestBody.addedAmendments));
  formData.append("grewCoverCrops", String(requestBody.grewCoverCrops));
  // No fertilizer answer means "no": the backend has no flag for it. Only sent
  // after "Yes"; stale answers from a changed mind are dropped.
  if (requestBody.usedFertilizer) {
    formData.append("fertilizerType", requestBody.fertilizerType!);
    if (requestBody.fertilizerType === "other")
      formData.append("fertilizerOther", requestBody.fertilizerOther!.trim());
    formData.append(
      "fertilizerYearlyAmountInKg",
      String(requestBody.fertilizerYearlyAmountInKg),
    );
  }
  formData.append("irrigated", String(requestBody.irrigated));
  formData.append("boundaries", JSON.stringify(requestBody.boundaries));

  appendPhotos(formData, "photoList", requestBody.photoList, "area");

  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/areas/${farmId}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    },
  );

  await throwIfNotOk(response);

  const rawArea: IRawDetailArea = await response.json();
  const area: IDetailArea = toDetailArea(rawArea);
  return area;
};

export const updateAreaSignature = async (
  token: string | null,
  farmId: string,
  areaId: string,
  requestBody: { signature: string },
) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/areas/${farmId}/${areaId}/signature`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    },
  );

  await throwIfNotOk(response);
};
