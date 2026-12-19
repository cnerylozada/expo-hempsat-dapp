import { throwIfNotOk } from "@/server/http";
import { File } from "expo-file-system";
import { keccak256, padHex, sha256, stringToBytes } from "thirdweb/utils";

// How a row is shaped before hashing it for the chain. `fields` are the
// table's column names, so they stay snake_case: they are data, not keys.
interface ICanonicalTemplate {
  table: string;
  fields: string[];
  // The row has images: their sha256 goes in the canonical JSON.
  images?: boolean;
}

const getCanonicalTemplateByTableName = async (tableName: string) => {
  const response = await fetch(
    `${process.env.EXPO_PUBLIC_API_URL}/canonical-templates/${tableName}`,
    { method: "GET" },
  );

  await throwIfNotOk(response);

  const template: ICanonicalTemplate = await response.json();
  return template;
};

// sha256 of a photo's bytes, as hex without 0x. Hash the original file (the
// one that was uploaded), not a stored copy.
export const sha256HexOfPhoto = async (uri: string) =>
  sha256(await new File(uri).bytes()).slice(2);

const toCamelCase = (column: string) =>
  column.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());

// The row's values in template order. The row is the mapped camelCase one, so
// each column is read by its camelCase name; its values must be exactly what
// the backend returned.
const pickTemplateFields = (fields: string[], row: object) => {
  const values = new Map(Object.entries(row));
  return Object.fromEntries(
    fields.map((field) => [field, values.get(toCamelCase(field))]),
  );
};

// imageHashes: sha256 of each photo, sorted so upload order doesn't matter.
const buildCanonicalJson = (
  template: ICanonicalTemplate,
  row: object,
  imageHashes: string[] = [],
) => {
  const canonical: Record<string, unknown> = {
    table: template.table,
    row: pickTemplateFields(template.fields, row),
  };
  if (template.images) canonical.images = [...imageHashes].sort();
  return JSON.stringify(canonical);
};

// keccak256 of the row shaped by its table's template: what goes on chain.
export const getCanonicalHash = async (
  tableName: string,
  row: object,
  imageHashes?: string[],
) => {
  const template = await getCanonicalTemplateByTableName(tableName);
  const canonicalJson = buildCanonicalJson(template, row, imageHashes);
  console.log("canonicalJson", canonicalJson);

  return keccak256(stringToBytes(canonicalJson));
};

// A row's uuid as the bytes32 recordId the contract keys records by.
export const uuidToRecordId = (uuid: string) =>
  padHex(`0x${uuid.replaceAll("-", "")}`, { dir: "right", size: 32 });
