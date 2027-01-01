export type DraftStatusKey =
  | "restored"
  | "readUnavailable"
  | "saved"
  | "saveUnavailable"
  | "removed"
  | "removeUnavailable"
  | "validNotPublished"
  | "signInRequired"
  | "serverUnavailable";

type DraftErrorField =
  | "category"
  | "title"
  | "description"
  | "governorate"
  | "city"
  | "price"
  | "contractType"
  | "salaryMin"
  | "salaryMax";

export const draftErrorMessages: Record<"ar" | "fr", Record<DraftErrorField, string>>;
export const draftStatusMessages: Record<"ar" | "fr", Record<DraftStatusKey, string>>;
