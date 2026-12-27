import { IDetailArea, IRawDetailArea } from "@/server/models/areas";
import { IClosure, IRawClosure } from "@/server/models/closure";
import { File, Paths } from "expo-file-system";
import { sha256 } from "thirdweb/utils";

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
// so the same day always compares as equal. The start of the day, because the
// backend rejects future dates and a later hour of today may not have come yet.
export const toRequestDate = (date: Date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  return startOfDay.toISOString();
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

export const toClosure = (rawClosure: IRawClosure): IClosure => ({
  id: rawClosure.id,
  practiceId: rawClosure.practice_id,
  checkedAt: new Date(rawClosure.checked_at),
  tillageAt: rawClosure.tillage_at ? new Date(rawClosure.tillage_at) : null,
  tillageTimes: rawClosure.tillage_times,
  tillageArea: rawClosure.tillage_area,
  tillagePractice: rawClosure.tillage_practice,
  fertilizerAt: rawClosure.fertilizer_at
    ? new Date(rawClosure.fertilizer_at)
    : null,
  fertilizerType: rawClosure.fertilizer_type,
  fertilizerOther: rawClosure.fertilizer_other,
  fertilizerAmountInKg: rawClosure.fertilizer_amount_in_kg,
  burnAt: rawClosure.burn_at ? new Date(rawClosure.burn_at) : null,
  burnMaterial: rawClosure.burn_material,
  burnMaterialOther: rawClosure.burn_material_other,
  burnArea: rawClosure.burn_area,
  practiceClosures: rawClosure.practice_closures.map((rawPracticeClosure) => ({
    id: rawPracticeClosure.id,
    practiceId: rawPracticeClosure.practice_id,
    endReason: rawPracticeClosure.end_reason,
    harvestAt: rawPracticeClosure.harvest_at
      ? new Date(rawPracticeClosure.harvest_at)
      : null,
    harvestAmountInKg: rawPracticeClosure.harvest_amount_in_kg,
  })),
  photoList: rawClosure.photoList,
});

// sha256 of a photo's bytes, as hex without 0x. Hash the original file (the
// one that was uploaded), not a stored copy.
export const sha256HexOfPhoto = async (uri: string) =>
  sha256(await new File(uri).bytes()).slice(2);

// sha256 of each stored photo, as hex without 0x. Hashes the stored files, not
// the originals: a file changed in storage breaks the on-chain match.
export const getStoredPhotoHashes = (photoList: string[]) =>
  Promise.all(
    photoList.map(async (url) => {
      const photo = await File.downloadFileAsync(url, Paths.cache, {
        idempotent: true,
      });
      return sha256(await photo.bytes()).slice(2);
    }),
  );

export const toCamelCase = (column: string) =>
  column.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
