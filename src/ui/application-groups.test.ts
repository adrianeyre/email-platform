import { describe, expect, it } from "vitest";
import { readText } from "./api-client.js";
import {
  groupByApplication,
  noApplication,
  readApplicationFilter,
} from "./application-groups.js";

const applications = [
  { id: "a2", name: "Wizzaroo" },
  { id: "a1", name: "Lookout" },
];
const rows = [
  { id: "t1", name: "Alert", applicationId: "a1" },
  { id: "t2", name: "Reset your password", applicationId: "a2" },
  { id: "t3", name: "Password changed", applicationId: "a2" },
  { id: "t4", name: "Draft", applicationId: null },
];

const group = (search = "", application = "") =>
  groupByApplication(rows, applications, { search, application }, (row) =>
    readText(row, "name"),
  ).map(({ name, rows: found }) => [
    name,
    found.map((row) => readText(row, "id")),
  ]);

describe("grouping by application", () => {
  it("puts each row under its application, by name, and those of none last", () => {
    expect(group()).toEqual([
      ["Lookout", ["t1"]],
      ["Wizzaroo", ["t2", "t3"]],
      ["No application", ["t4"]],
    ]);
  });

  it("keeps one application's rows, or those of none", () => {
    expect(group("", "a2")).toEqual([["Wizzaroo", ["t2", "t3"]]]);
    expect(group("", noApplication)).toEqual([["No application", ["t4"]]]);
  });

  it("searches every word, in the row and its application's name", () => {
    expect(group("PASSWORD")).toEqual([["Wizzaroo", ["t2", "t3"]]]);
    expect(group(" reset wizzaroo ")).toEqual([["Wizzaroo", ["t2"]]]);
    expect(group("lookout")).toEqual([["Lookout", ["t1"]]]);
    expect(group("password", "a1")).toEqual([]);
  });

  it("shows a row whose application isn't listed under no application", () => {
    expect(
      groupByApplication(
        [{ id: "t5", applicationId: "gone" }],
        applications,
        { search: "", application: "" },
        () => "",
      ).map(({ id }) => id),
    ).toEqual([noApplication]);
  });

  it("reads the filter from the page's address", () => {
    expect(readApplicationFilter("?search=reset+me&application=a1")).toEqual({
      search: "reset me",
      application: "a1",
    });
    expect(readApplicationFilter("")).toEqual({ search: "", application: "" });
  });
});
