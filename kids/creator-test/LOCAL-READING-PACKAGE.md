# KIDS TEST – local private Ṣaḥābah reading package

Separate collection following the ten Mubashšarūn, without a new audio player. It is activated only by the creator Worker. No draft text or image is checked into this public repository.

Import a local JSON file with schema `kids-creator-private-reading-v1`, category.id `sahaba-additional`, and items with unique id/name/nameAr, title, honorific, masterStoryText, sourceRefs, readOnly=true, audioStatus="not-produced", optional artworkData as base64 data URI. Local file contents remain in memory; no upload or persistence. Existing catalogs are checked before import; rejected items do not change the active library. Source verification and visual review remain editorial duties.

This change does not dispatch the creator deployment. Run the existing **Deploy Dar Test App** workflow manually, branch `kids-creator-staging`, target `kids-creator`, only after review. Never merge into main as part of this test. Never add private draft assets to this public repository or public worker. No ElevenLabs.