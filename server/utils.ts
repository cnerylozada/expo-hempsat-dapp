import { IDetailArea, IRawDetailArea } from "@/server/models/areas";

// React Native's fetch uploads a file from a { uri, name, type } object, which
// the DOM FormData types don't model — hence the Blob cast, kept to this one place.
export const appendPhotos = (
  formData: FormData,
  fieldName: string,
  photoList: { uri: string }[],
  namePrefix: string,
) => {
  const timestamp = Date.now();
  photoList.forEach((photo, index) => {
    const extension = photo.uri.split(".").pop() ?? "jpg";
    formData.append(fieldName, {
      uri: photo.uri,
      name: `${namePrefix}-${timestamp}-${index}.${extension}`,
      type: extension === "png" ? "image/png" : "image/jpeg",
    } as unknown as Blob);
  });
};

// The farmer picks a day; the app picks the time. Same time for every date,
// so the same day always compares as equal. Noon stays on the same UTC day for
// anyone within 11 hours of UTC.
export const toRequestDate = (date: Date) => {
  const noon = new Date(date);
  noon.setHours(12, 0, 0, 0);
  return noon.toISOString();
};

export const toDetailArea = (rawArea: IRawDetailArea): IDetailArea => ({
  id: rawArea.id,
  farmId: rawArea.farm_id,
  name: rawArea.name,
  description: rawArea.description,
  boundaries: rawArea.boundaries,
  crop: rawArea.crop,
  tillageTimes: rawArea.tillage_times,
  tillageArea: rawArea.tillage_area,
  tillagePractice: rawArea.tillage_practice,
  monthsUnderPractice: rawArea.months_under_practice,
  irrigated: rawArea.irrigated,
  residueManagement: rawArea.residue_management,
  fertilizerType: rawArea.fertilizer_type,
  fertilizerOther: rawArea.fertilizer_other,
  fertilizerYearlyAmountInKg: rawArea.fertilizer_yearly_amount_in_kg,
  addedAmendments: rawArea.added_amendments,
  grewCoverCrops: rawArea.grew_cover_crops,
  createdAt: new Date(rawArea.created_at),
});
