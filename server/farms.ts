import { throwIfNotOk } from "@/server/http";
import { CreateFarmInput, IFarm, IRawFarm } from "@/server/models/farms";
import { appendPhotos } from "@/server/utils";

export const getMyFarmList = async (token: string | null) => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/farms`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });

  await throwIfNotOk(response);

  const rawFarmList: IRawFarm[] = await response.json();
  const farmList: IFarm[] = rawFarmList.map((farm) => ({
    ...farm,
    createdAt: new Date(farm.created_at),
    parcelId: farm.parcel_id,
  }));

  return farmList;
};

export const getMyFarmById = async (token: string | null, id: string) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/farms/${id}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  await throwIfNotOk(response);

  const rawFarm: IRawFarm = await response.json();
  const farm: IFarm = {
    ...rawFarm,
    createdAt: new Date(rawFarm.created_at),
    parcelId: rawFarm.parcel_id,
  };
  return farm;
};

export const registerFarm = async (
  token: string | null,
  requestBody: CreateFarmInput,
) => {
  const formData = new FormData();
  formData.append("name", String(requestBody.name));
  formData.append("boundaries", JSON.stringify(requestBody.boundaries));

  appendPhotos(
    formData,
    "photoList",
    requestBody.titleDeedPhotoList,
    "title-deed",
  );

  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/farms`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  await throwIfNotOk(response);
};
