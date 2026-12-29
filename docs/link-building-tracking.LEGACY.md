# Legacy link-building log (frozen)

`docs/link-building-tracking.json` is the old log with the legacy status scheme (`init`, `verified`, `analysis`, `blocked`, `account_created`, ...).
It is kept only for history and is **not** the source of truth.

The active, validated log is [`link_building_results.json`](../link_building_results.json) in the repository root, which follows the `link-building` v3.3.0 schema.
All 24 entries from the legacy file were migrated there as `success`, `failed` or `skipped` with a note recording the original status.

Do not append to the legacy file.
