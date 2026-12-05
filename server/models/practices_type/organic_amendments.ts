// Column types that only the organic_amendments_practices table uses.
export type AmendmentType = "compost" | "manure" | "other";

// Only asked when the amendment is manure.
export type ManureAnimal =
  "cattle" | "poultry" | "pigs" | "sheep_or_goats" | "other";

export type Moisture = "wet" | "dry";
