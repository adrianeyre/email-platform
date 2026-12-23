# Pinned by digest, and age and rclone by version (pen test I4, #183): they encrypt and ship every backup, so what they
# are is fixed by this checkout. Alpine keeps only the current build of a package, so when one goes the build stops
# here; bump the digest and versions together, as docs/operations/deploying.md, "Updating an image", describes.
FROM postgres:18-alpine@sha256:8b91ad9fee480dd9c050dd82285299bd6922db2a7cf19afb00fdb936ec561ce5
RUN apk add --no-cache age=1.4.0-r0 rclone=1.76.0-r0
COPY backup.sh restore.sh nightly.sh backup-health.sh /usr/local/bin/
USER postgres
ENTRYPOINT []
CMD ["nightly.sh"]
