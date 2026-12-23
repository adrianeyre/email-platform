/**
 * The built-in email of Lookout, the dashboard that watches a server: one alert, with its own Header, Footer and
 * Configuration. One email can hold several problems, and the ones that are fixed, so Lookout can group its alerts
 * rather than send one email each. Add them with `pnpm cli templates:add-built-ins --set lookout`.
 */
import {
  createButtonBlock,
  createDesign,
  createDividerBlock,
  createHtmlBlock,
  createTextBlock,
  spacing,
  type Design,
  type HtmlBlock,
  type TextBlock,
} from "./design/model.js";
import { lookoutMarkSvg } from "./assets/lookout-mark.js";
import type { BuiltInEmail, BuiltInPart } from "./built-in-emails.js";

const colours = {
  ground: "#f1f5f9",
  card: "#ffffff",
  border: "#e2e8f0",
  ink: "#0f172a",
  body: "#334155",
  muted: "#475569",
  link: "#0f766e",
  problemGround: "#fef2f2",
  problemBorder: "#dc2626",
  fixedGround: "#f0fdf4",
  fixedBorder: "#16a34a",
} as const;

const fontStack =
  "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const sideSpace = 32;

const text = (html: string, top = 0, bottom = 16): TextBlock => ({
  ...createTextBlock(html),
  padding: { top, right: sideSpace, bottom, left: sideSpace },
});

const small = (html: string) =>
  `<span style="color: ${colours.muted}; font-size: 13px">${html}</span>`;

const withLookoutSettings = (design: Design, preheader = ""): Design => {
  design.settings = {
    ...design.settings,
    preheader,
    backgroundColor: colours.ground,
    contentBackgroundColor: colours.card,
    contentBorderColor: colours.border,
    contentBorderRadius: 12,
    contentWidth: 560,
    contentPadding: 32,
    fontFamily: fontStack,
    fontSize: 16,
    lineHeight: 1.5,
    textColor: colours.body,
    headingColor: colours.ink,
    linkColor: colours.link,
  };
  return design;
};

/** One panel per item of a list variable, each with a `title` and a `detail`. Nothing shows for an empty list. */
const panels = (
  listVariable: string,
  heading: string,
  ground: string,
  border: string,
): HtmlBlock => ({
  ...createHtmlBlock(
    `<p style="margin:0 0 8px;font-family:${fontStack};font-size:14px;font-weight:700;color:${colours.ink};">${heading}</p>` +
      `{{#each ${listVariable}}}<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 12px;border-collapse:separate;"><tr>` +
      `<td bgcolor="${ground}" style="background-color:${ground};border-left:4px solid ${border};border-radius:6px;padding:12px 16px;font-family:${fontStack};word-break:break-word;">` +
      `<strong style="color:${colours.ink};font-size:15px;">{{title}}</strong><br>` +
      `<span style="color:${colours.body};font-size:14px;">{{detail}}</span></td></tr></table>{{/each}}`,
  ),
  padding: { top: 0, right: sideSpace, bottom: 12, left: sideSpace },
  showIf: listVariable,
});

export const lookoutConfiguration = {
  name: "Lookout",
  fromEmail: "no-reply@adrianeyre.co.uk",
  fromName: "Lookout",
} as const;

export const lookoutEmails: readonly BuiltInEmail[] = [
  {
    name: "Lookout - Alert",
    slug: "lookout-alert",
    headerName: "Lookout",
    footerName: "Lookout",
    configurationName: lookoutConfiguration.name,
    category: "Alerts",
    description:
      "What Lookout found wrong on a server, and what is fixed, grouped in one email. Leave dashboardUrl out to hide the button.",
    subject: "[{{hostName}}] {{title}}",
    variables: ["title", "hostName", "sentAt", "problems", "fixed"],
    sampleVariables: {
      title: "2 problems need attention",
      hostName: "home-server",
      sentAt: "23 December 2026 at 10:48",
      problems: [
        {
          title: "Website down: https://shop.example.com/",
          detail: "Connection refused, for 5 minutes",
        },
        {
          title: "Disk nearly full: /",
          detail: "93% used, 14 GB free",
        },
      ],
      fixed: [
        {
          title: "Container problem: web",
          detail: "Running normally again",
        },
      ],
      dashboardUrl: "https://lookout.example.com/",
    },
    design: withLookoutSettings(
      createDesign([
        text(`<h1><span style="font-size: 22px">{{title}}</span></h1>`, 0, 4),
        text(`<p>${small("On {{hostName}}, {{sentAt}}")}</p>`, 0, 20),
        panels(
          "problems",
          "Needs attention",
          colours.problemGround,
          colours.problemBorder,
        ),
        panels(
          "fixed",
          "Back to normal",
          colours.fixedGround,
          colours.fixedBorder,
        ),
        {
          ...createButtonBlock("Open Lookout", "{{dashboardUrl}}"),
          padding: { top: 8, right: sideSpace, bottom: 16, left: sideSpace },
          align: "left",
          buttonColor: colours.ink,
          borderRadius: 8,
          showIf: "dashboardUrl",
        },
      ]),
      "{{#each problems}}{{title}}. {{/each}}{{#each fixed}}Fixed: {{title}}. {{/each}}",
    ),
  },
];

export const lookoutParts: readonly BuiltInPart[] = [
  {
    kind: "header",
    name: "Lookout",
    description: "Lookout's telescope and name, above every Lookout email.",
    sampleVariables: {},
    design: withLookoutSettings(
      createDesign([
        {
          // The name is text, so mail apps that don't show inline SVG (Gmail, Outlook on Windows) still show it.
          ...createHtmlBlock(
            `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>` +
              `<td style="padding-right:12px;line-height:0;vertical-align:middle;">${lookoutMarkSvg}</td>` +
              `<td style="font-family:${fontStack};font-size:22px;font-weight:700;color:${colours.ink};vertical-align:middle;">Lookout</td></tr></table>`,
          ),
          padding: { top: 0, right: sideSpace, bottom: 0, left: sideSpace },
        },
        {
          ...createDividerBlock(),
          padding: spacing(20, sideSpace),
          color: colours.border,
        },
      ]),
    ),
  },
  {
    kind: "footer",
    name: "Lookout",
    description:
      "Why the email came and where to turn alerts off, under every Lookout email.",
    sampleVariables: {},
    design: withLookoutSettings(
      createDesign([
        {
          ...createDividerBlock(),
          padding: spacing(8, sideSpace),
          color: colours.border,
        },
        text(
          `<p>${small("Lookout sent this because alerts are on for this address. Choose which alerts you get, or turn them off, under <strong>Settings</strong> in Lookout.")}</p>`,
          8,
          8,
        ),
        text(
          `<p>${small("This is an automated message, so replies aren't read.")}</p>`,
          0,
          0,
        ),
      ]),
    ),
  },
];
