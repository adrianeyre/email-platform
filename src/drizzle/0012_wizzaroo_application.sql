-- Migration 0007 named the one Application of an install with several keys, or none, "Existing application". When that
-- Application owns the Wizzaroo Configuration it is Wizzaroo, so it is given the name. It is renamed rather than
-- replaced, so its API Keys still reach its Templates and may still send from its address.
UPDATE "applications" SET "name" = 'Wizzaroo'
WHERE "name" = 'Existing application'
  AND EXISTS (
    SELECT 1 FROM "configurations"
    WHERE "configurations"."application_id" = "applications"."id"
      AND "configurations"."name" = 'Wizzaroo'
  )
  AND NOT EXISTS (SELECT 1 FROM "applications" AS "other" WHERE lower("other"."name") = 'wizzaroo');
