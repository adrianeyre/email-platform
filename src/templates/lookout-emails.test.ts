import { describe, expect, it } from "vitest";
import {
  toPartBody,
  toTemplateBody,
  type BuiltInEmail,
  type BuiltInPart,
} from "./built-in-emails.js";
import {
  allBuiltInEmails,
  allBuiltInParts,
  builtInSets,
  isBuiltInSetName,
} from "./built-in-sets.js";
import { composeHtml } from "./compose.js";
import { parseDesign } from "./design/model.js";
import {
  lookoutConfiguration,
  lookoutEmails,
  lookoutParts,
} from "./lookout-emails.js";
import { checkRequiredVariables, renderTemplate } from "./render.js";

const findAlert = (): BuiltInEmail => {
  const [email] = lookoutEmails;
  if (email === undefined) {
    throw new Error("missing the Lookout alert");
  }
  return email;
};

const findPart = (kind: "header" | "footer"): BuiltInPart => {
  const part = lookoutParts.find((item) => item.kind === kind);
  if (part === undefined) {
    throw new Error(`missing the Lookout ${kind}`);
  }
  return part;
};

/** The alert as it is sent: between its Header and Footer. */
const renderAlert = (variables: Record<string, unknown>) => {
  const body = toTemplateBody(findAlert());
  return renderTemplate(
    {
      subject: body.subject,
      html: composeHtml(
        body,
        toPartBody(findPart("header")),
        toPartBody(findPart("footer")),
      ),
    },
    variables,
  );
};

describe("the Lookout alert", () => {
  const samples = findAlert().sampleVariables;

  it("has a stable slug, and its own header, footer and configuration", () => {
    expect(findAlert()).toMatchObject({
      name: "Lookout - Alert",
      slug: "lookout-alert",
      headerName: "Lookout",
      footerName: "Lookout",
      configurationName: "Lookout",
    });
    expect(lookoutParts.map(({ kind, name }) => [kind, name])).toEqual([
      ["header", "Lookout"],
      ["footer", "Lookout"],
    ]);
    expect(lookoutConfiguration).toEqual({
      name: "Lookout",
      fromEmail: "no-reply@adrianeyre.co.uk",
      fromName: "Lookout",
    });
  });

  it("shows every problem and every fix between the header and footer", () => {
    const { subject, html, text } = renderAlert(samples);
    expect(subject).toBe("[home-server] 2 problems need attention");
    expect(html).not.toMatch(/\{\{|\}\}/u);
    // Handlebars escapes nothing in "/", so an address reads as it was given.
    expect(text).toContain("Website down: https://shop.example.com/");
    expect(text).toContain("Disk nearly full: /");
    expect(text).toContain("Container problem: web");
    expect(html).toContain('href="https://lookout.example.com/"');
    const order = [
      ">Lookout</td>",
      "Needs attention",
      "Back to normal",
      "Open Lookout",
      "alerts are on for this address",
    ].map((part) => html.indexOf(part));
    expect(order).not.toContain(-1);
    expect(order).toEqual(order.toSorted((a, b) => a - b));
  });

  it("leaves out an empty list, and the button without an address", () => {
    const onlyFixed = renderAlert({
      ...samples,
      problems: [],
      dashboardUrl: undefined,
    });
    expect(onlyFixed.html).not.toContain("Needs attention");
    expect(onlyFixed.html).toContain("Back to normal");
    expect(onlyFixed.html).not.toContain("Open Lookout");
    const onlyProblems = renderAlert({ ...samples, fixed: [] });
    expect(onlyProblems.html).toContain("Needs attention");
    expect(onlyProblems.html).not.toContain("Back to normal");
  });

  it("needs everything but the dashboard's address", () => {
    expect(
      checkRequiredVariables(findAlert().variables, {}).map(
        (problem) => problem.field,
      ),
    ).toEqual([
      "variables.title",
      "variables.hostName",
      "variables.sentAt",
      "variables.problems",
      "variables.fixed",
    ]);
  });

  it("escapes what a server named, such as a container", () => {
    const { html } = renderAlert({
      ...samples,
      problems: [{ title: "<script>x</script>", detail: "<b>y</b>" }],
    });
    expect(html).not.toContain("<script>x");
    expect(html).toContain("&lt;script&gt;x&lt;/script&gt;");
    expect(html).toContain("&lt;b&gt;y&lt;/b&gt;");
  });

  it.each([findAlert().design, ...lookoutParts.map((part) => part.design)])(
    "opens in the designer unchanged (%#)",
    (design) => {
      expect(parseDesign(JSON.parse(JSON.stringify(design)))).toEqual(design);
    },
  );
});

describe("the built-in sets", () => {
  it("share no template name, slug, part or configuration", () => {
    const unique = (values: string[]) => {
      expect(new Set(values).size).toBe(values.length);
    };
    unique(allBuiltInEmails.map((email) => email.name));
    unique(allBuiltInEmails.map((email) => email.slug));
    unique(allBuiltInParts.map((part) => `${part.kind} ${part.name}`));
    unique(Object.values(builtInSets).map((set) => set.configuration.name));
  });

  it("are known by name, and nothing on Object is", () => {
    expect(isBuiltInSetName("lookout")).toBe(true);
    expect(isBuiltInSetName("toString")).toBe(false);
  });
});
