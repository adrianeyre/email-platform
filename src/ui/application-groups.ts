import { readText } from "./api-client.js";

/** The Application filter's value for rows owned by no Application. */
export const noApplication = "none";

export interface ApplicationFilter {
  search: string;
  /** An Application's ID, `noApplication`, or "" for every one. */
  application: string;
}

export interface ApplicationGroup {
  /** The Application's ID, or `noApplication`. */
  id: string;
  name: string;
  rows: unknown[];
}

/**
 * The rows that match the filter, under the Application that owns each: Applications by name, then those of none. The
 * search looks for every word in the row's own text and its Application's name, in any order and case.
 */
export const groupByApplication = (
  rows: readonly unknown[],
  applications: readonly unknown[],
  filter: ApplicationFilter,
  textOf: (row: unknown) => string,
): ApplicationGroup[] => {
  const words = filter.search
    .toLowerCase()
    .split(/\s+/u)
    .filter((word) => word !== "");
  const groups = [
    ...applications
      .map((row) => ({ id: readText(row, "id"), name: readText(row, "name") }))
      .toSorted((a, b) => a.name.localeCompare(b.name)),
    { id: noApplication, name: "No application" },
  ].map((group): ApplicationGroup => ({ ...group, rows: [] }));
  const byId = new Map(groups.map((group) => [group.id, group]));
  for (const row of rows) {
    const group =
      byId.get(readText(row, "applicationId")) ?? byId.get(noApplication);
    if (
      group === undefined ||
      (filter.application !== "" && filter.application !== group.id)
    ) {
      continue;
    }
    const text = `${textOf(row)} ${group.name}`.toLowerCase();
    if (words.every((word) => text.includes(word))) {
      group.rows.push(row);
    }
  }
  return groups.filter((group) => group.rows.length > 0);
};

/** The filter in a list page's address, so going back to the list keeps it. */
export const readApplicationFilter = (query: string): ApplicationFilter => {
  const params = new URLSearchParams(query);
  return {
    search: params.get("search") ?? "",
    application: params.get("application") ?? "",
  };
};
