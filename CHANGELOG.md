# Changelog

## 8.2.0 — Character Stats presentation

- Added a compact Base Stats / Details layout with familiar offensive attribute groups, an inline equipment snapshot and a dedicated edit mode.
- Retained the full editable table under All stats.
- No reference stat or calculation changes. Existing V8 schema remains compatible.

## 8.1.0 — Hybrid architecture

- Separated V8.0 source into HTML, CSS, reference-data files and focused JavaScript files.
- Preserved calculation logic, character benchmark, UI style, local-storage keys and V8 JSON schema.
- Added a reproducible dependency-free offline HTML build and freshness check.
- Added automated regression tests for both editions and all 160 Base Levels.
- Added a GitHub Actions workflow that validates and packages offline releases.
- Added deployment and local development instructions.
- No new ROX combat formulas; existing estimates and limitations remain.

## 8.0.0

- Original standalone web edition with proportional Base Level targets, equipment, enchantments, cards, Divinity, Awakening, companion, pet, comparison, snapshots, and JSON import/export.
