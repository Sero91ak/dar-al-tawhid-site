# KIDS TEST – private local reading collections
The Ṣaḥābah collection is integrated after the ten Mubashšarūn in the creator app only. Imports stay in IndexedDB on that device, with explicit removal; no upload, no audio, no public draft assets. Existing player and public content are untouched. A package is revalidated against eight existing story/lesson sources on import and restore. Story groups sort by eraOrder and displayOrder (editorial order, not rank). Biographies require 850 words; shorter authentic episodes are allowed as episodes. Use only a reviewed local JSON package. The manual deployment gate remains unchanged: Deploy Dar Test App, kids-creator-staging, target kids-creator. No main merge.

## Local real-package acceptance
Before importing private drafts, run from the checked-out staging repository:

```sh
node kids/tools/check-creator-private-sahaba-package.cjs /private/path/KIDS-TEST-Sahaba-Import-013.json
```

This uses the actual importer and all eight checked-out catalogs. It checks cross-field ID/name/alias collisions and identical WebP files. It does not publish or upload the input. A successful result does not replace historical/visual review or the real iPhone/iPad acceptance. Keep the existing manual deployment gate; do not commit the input JSON or draft media to this public repository.
