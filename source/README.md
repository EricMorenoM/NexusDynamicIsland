# NEXUS ISLAND — JinSB source

This directory follows the JinSB source-template layout:

- `source.json`: source metadata.
- `icon.png`: source icon (to be added).
- `tweaks/NexusIsland/package.json`: tweak metadata and JinSB settings.
- `tweaks/NexusIsland/tweak.js`: SpringBoard JavaScript entry point.

## Current status

This is an initial scaffold, not a functional launcher yet. The first implementation milestone is to identify a reliable, non-conflicting way to recognize a downward gesture beginning on Dynamic Island on the target iOS version, then present and dismiss the panel without breaking native Dynamic Island interactions.

## Planned modules

1. Gesture and panel lifecycle.
2. Liquid Glass-style launcher UI.
3. Editable shortcuts and folders.
4. Compact media controls and Spotify testing.
