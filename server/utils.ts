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
