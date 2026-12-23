import { useState, type ReactNode } from "react";
import { readRecords, readText } from "./api-client.js";
import {
  groupByApplication,
  noApplication,
  readApplicationFilter,
  type ApplicationFilter,
} from "./application-groups.js";
import { buildQueryString } from "./query-string.js";
import {
  EmptyState,
  FailureNotice,
  LoadingState,
  SelectField,
  TextField,
} from "./ui-parts.js";
import { useApiData, type ApiData } from "./use-api-data.js";

/**
 * A list page's rows, a table for each Application that owns some, with a search and an Application filter above them.
 * The filter is kept in the page's address, so it is still there on coming back from a row.
 */
export const ApplicationList = ({
  list,
  rows,
  plural,
  textOf,
  head,
  renderRow,
}: {
  list: ApiData;
  rows: readonly unknown[];
  /** What the rows are, such as "templates". */
  plural: string;
  /** The text of a row the search looks in, beside its Application's name. */
  textOf: (row: unknown) => string;
  /** The table's header cells. */
  head: ReactNode;
  /** One row's cells. */
  renderRow: (row: unknown) => ReactNode;
}) => {
  const applications = useApiData("/app/applications");
  const [filter, setFilter] = useState(() =>
    readApplicationFilter(window.location.search),
  );
  const update = (change: Partial<ApplicationFilter>) => {
    const next = { ...filter, ...change };
    setFilter(next);
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${buildQueryString({ ...next })}`,
    );
  };
  const applicationRows = readRecords(applications.data, "applications");
  const groups = groupByApplication(rows, applicationRows, filter, textOf);
  const isLoading = list.isLoading || applications.isLoading;
  if (isLoading || list.error !== undefined) {
    return (
      <>
        <LoadingState isLoading={isLoading} />
        <FailureNotice error={list.error} />
      </>
    );
  }
  if (rows.length === 0) {
    return <EmptyState>No {plural} yet.</EmptyState>;
  }
  const shown = groups.reduce((total, group) => total + group.rows.length, 0);
  return (
    <>
      <FailureNotice error={applications.error} />
      <search className="filter-bar">
        <TextField
          label="Search"
          type="search"
          value={filter.search}
          onChange={(search) => {
            update({ search });
          }}
          placeholder={`Find ${plural}`}
        />
        <SelectField
          label="Application"
          value={filter.application}
          onChange={(application) => {
            update({ application });
          }}
          options={[
            { value: "", label: "All applications" },
            ...applicationRows.map((row) => ({
              value: readText(row, "id"),
              label: readText(row, "name"),
            })),
            { value: noApplication, label: "No application" },
          ]}
        />
      </search>
      <p className="visually-hidden" role="status">
        {shown} of {rows.length} {plural} shown
      </p>
      {groups.length === 0 ? (
        <EmptyState>No {plural} match.</EmptyState>
      ) : (
        groups.map((group) => (
          <section key={group.id} aria-labelledby={`application-${group.id}`}>
            <h2 id={`application-${group.id}`}>
              {group.name}{" "}
              <span className="muted small">({group.rows.length})</span>
            </h2>
            <div
              className="table-scroll"
              role="region"
              aria-label={`${group.name} ${plural}`}
              tabIndex={0}
            >
              <table>
                <thead>
                  <tr>{head}</tr>
                </thead>
                <tbody>
                  {group.rows.map((row) => (
                    <tr key={readText(row, "id")}>{renderRow(row)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))
      )}
    </>
  );
};
