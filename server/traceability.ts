import { farmRecordsContract } from "@/libs/contracts";
import { throwIfNotOk } from "@/server/http";
import {
  getStoredPhotoHashes,
  sha256HexOfPhoto,
  toCamelCase,
} from "@/server/utils";
import { type Hex, prepareContractCall, readContract } from "thirdweb";
import { keccak256, padHex, stringToBytes } from "thirdweb/utils";

// How a row is shaped before hashing it for the chain. `fields` are the
// table's column names, so they stay snake_case: they are data, not keys.
interface ICanonicalTemplate {
  table: string;
  fields: string[];
  // The row has images: their sha256 goes in the canonical JSON.
  images?: boolean;
  // Tables whose rows come inside this row and are hashed with it.
  children?: ICanonicalTemplate[];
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
  if (template.children) {
    // Child rows sit in the row under their table's camelCase name.
    const values = new Map<string, object[]>(Object.entries(row));
    canonical.children = template.children.flatMap(({ table, fields }) =>
      (values.get(toCamelCase(table)) ?? []).map((childRow) => ({
        table,
        row: pickTemplateFields(fields, childRow),
      })),
    );
  }
  return JSON.stringify(canonical);
};

// keccak256 of the row shaped by its table's template: what goes on chain.
const getCanonicalHash = async (
  tableName: string,
  row: object,
  imageHashes?: string[],
) => {
  const template = await getCanonicalTemplateByTableName(tableName);
  const canonicalJson = buildCanonicalJson(template, row, imageHashes);

  return keccak256(stringToBytes(canonicalJson));
};

// The hash to record for a row that was just saved. Uses the original photos
// (the ones uploaded), not the stored copies.
export const getNewRowCanonicalHash = async (
  tableName: string,
  row: object,
  photoList: { uri: string }[] = [],
) => {
  const imageHashes = await Promise.all(
    photoList.map((photo) => sha256HexOfPhoto(photo.uri)),
  );
  return getCanonicalHash(tableName, row, imageHashes);
};

// A row's uuid as the bytes32 recordId the contract keys records by.
const uuidToRecordId = (uuid: string) =>
  padHex(`0x${uuid.replaceAll("-", "")}`, { dir: "right", size: 32 });

// The transaction that records a row's hash on chain, keyed by the row's id.
export const prepareRecordHashTx = (id: string, canonicalHash: Hex) =>
  prepareContractCall({
    contract: farmRecordsContract,
    method: "function record(bytes32 recordId, bytes32 canonicalHash)",
    params: [uuidToRecordId(id), canonicalHash],
  });

// Whether the hash matches the one the smart account recorded on chain for
// this row. No account or a failed read counts as not verified.
const isHashRecordedOnChain = async (
  smartAccount: string | undefined,
  id: string,
  canonicalHash: Hex,
) => {
  if (!smartAccount) return false;

  return readContract({
    contract: farmRecordsContract,
    method:
      "function verifyRecord(address user, bytes32 recordId, bytes32 canonicalHash) view returns (bool)",
    params: [smartAccount, uuidToRecordId(id), canonicalHash],
  }).catch(() => false);
};

// Whether a row and its stored photos still match what was recorded on chain.
export const verifyRowOnChain = async (
  smartAccount: string | undefined,
  tableName: string,
  row: { id: string },
  photoList: string[] = [],
) => {
  const imageHashes = await getStoredPhotoHashes(photoList);
  const canonicalHash = await getCanonicalHash(tableName, row, imageHashes);
  return isHashRecordedOnChain(smartAccount, row.id, canonicalHash);
};
