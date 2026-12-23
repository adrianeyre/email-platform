import {
  builtInConfiguration,
  builtInEmails,
  builtInParts,
  type BuiltInEmail,
  type BuiltInPart,
} from "./built-in-emails.js";
import {
  lookoutConfiguration,
  lookoutEmails,
  lookoutParts,
} from "./lookout-emails.js";

/** One application's built-in emails, with the Header, Footer and Configuration they are sent with. */
export interface BuiltInSet {
  configuration: { name: string; fromEmail: string; fromName: string };
  parts: readonly BuiltInPart[];
  emails: readonly BuiltInEmail[];
}

/**
 * The built-in sets, by the name `--set` takes. They are added apart because each belongs to its own Application, whose
 * API keys can send only from its own addresses (ADR 0009).
 */
export const builtInSets = {
  wizzaroo: {
    configuration: builtInConfiguration,
    parts: builtInParts,
    emails: builtInEmails,
  },
  lookout: {
    configuration: lookoutConfiguration,
    parts: lookoutParts,
    emails: lookoutEmails,
  },
} as const satisfies Record<string, BuiltInSet>;

export type BuiltInSetName = keyof typeof builtInSets;

export const defaultBuiltInSet: BuiltInSetName = "wizzaroo";

export const isBuiltInSetName = (name: string): name is BuiltInSetName =>
  Object.hasOwn(builtInSets, name);

/** Every built-in email and part, whichever set it is in, for the gallery. */
export const allBuiltInEmails: readonly BuiltInEmail[] = Object.values(
  builtInSets,
).flatMap((set: BuiltInSet) => set.emails);

export const allBuiltInParts: readonly BuiltInPart[] = Object.values(
  builtInSets,
).flatMap((set: BuiltInSet) => set.parts);
