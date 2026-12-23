# Glossary

**User**
: A person who signs in to the UI with an email and password. Every User can do everything, until Wizzaroo adds a second School or another Application gets an API Key ([ADR 0011](docs/architectural-decision-record/0011-every-user-has-full-rights-until-the-second-school.md)). The first one is created with `pnpm cli user:create`.

**Application**
: A program that sends through the `/v1` API with API Keys of its own, such as Wizzaroo. It is not a User and never signs in to the UI. The platform keeps a row for each, named when a User makes a key for it, and Templates, Headers, Footers, Configurations and Messages can belong to one ([ADR 0009](docs/architectural-decision-record/0009-api-keys-belong-to-an-application.md)).

**API Key**
: A secret that lets an Application call the `/v1` API as a Bearer token (`ek_…`). Each belongs to one Application, and reaches only what is that Application's: it changes and deletes only its Templates, Headers and Footers, sends only from its Configurations' addresses or the default from address, and reads only its Messages. Anything else answers as if it did not exist. It is shown once and stored as a hash.

**Template**
: A named email: a subject, an HTML body, an optional text body, and the names of its **required variables**. All three parts are rendered with Handlebars. When the text body is empty, it is generated from the rendered HTML.

**Slug**
: A Template's short, unique handle for applications, such as `order-shipped`: 1 to 100 lowercase letters, numbers and hyphens, with no spaces. Applications send by it as `templateSlug`. A new Template's slug is made from its name; it can be edited, and renaming the Template keeps it.

**Design**
: The blocks a Template was made from in the visual designer, saved beside its HTML. Sending uses only the HTML. A Template whose HTML was written by hand has no Design.

**Block**
: One part of a Design: Text, Button, Image, Columns, Divider, Spacer or HTML. Every Block can have spacing, a box (background, border and rounding), a "show only if" variable and "hide on phones".

**Built-in email**
: One of the account and security emails that come with the app as Designs, such as "Reset your password". Add them with `pnpm cli templates:add-built-ins`, or one at a time from the new template gallery. They come in sets, one per Application, each with its own Header, Footer and Configuration: "wizzaroo" and "lookout".

**Header** and **Footer**
: Content shared by Templates, shown above or below a Template's own content when it is sent, such as a logo or legal notes. Each is made in the same designer as a Template. Changing one changes every Template using it, straight away.

**Configuration**
: Settings shared by Templates: a name, a from email address and a from name, and the Application it belongs to, if any. A Template using one is sent from `From name <from email address>` when the send request gives no from address. Its Application's API Keys may send from its address; no other key may. The built-in "Wizzaroo" Configuration sends from `Wizzaroo <no-reply@wizzaroo.adrianeyre.co.uk>`.

**Delivery**
: The page for the Settings below: the SMTP provider, default from address (`no-reply@adrianeyre.co.uk` on a new install) and log retention.

**Appearance**
: The colour mode (System, Light or Dark) and theme (Sky, Grape, Forest, Sunset, Berry or Lagoon) chosen on the Settings page from the account menu. It is saved in the browser, not on the server.

**Sample variables**
: Example values saved with a Template. They are used for the live preview and for test sends.

**Message**
: One email the app has been asked to send, and its row in the log. Its status is `queued`, then `sent` or `failed`. The row keeps the rendered subject, the recipients, the attempt count, the provider's message ID and the last error. It keeps the rendered bodies only while it is queued: the worker drops them once the Message is sent or has failed, and Retention's daily job drops them, failing the Message, if it is still queued after 7 days.

**Settings**
: The single set of options for the app: the SMTP provider (host, port, TLS, username and the encrypted password), the default from address, and the log retention in days.

**SMTP provider**
: The mail service the worker hands each Message to, such as Amazon SES SMTP, Postmark or Mailpit in development.

**Retention**
: How many days Messages are kept, 1 to 3,650 (90 by default). A daily job deletes older ones. It never keeps a Message's body: that goes once the Message is sent or failed, and after 7 days at most.

**Idempotency-Key**
: An optional header on `POST /v1/messages`. Repeating a key returns the first Message instead of sending again. Each Application's keys are its own: the same key from another Application is a new Message.
