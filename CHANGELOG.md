# Changelog

## 0.1.0

Initial release.

- Seeded maze generation with deterministic replay
- Continuous tide model that floods and uncovers cells
- Hidden paths revealed only below the current waterline
- Player movement with collision and flood-time pressure
- Multiple levels with increasing tide speed and amplitude
- Score, best-time tracking, and local persistence
- Keyboard, touch, and reduced-motion support
- Pure, dependency-free core (`src/core`) separated from rendering for plugin reuse
- CLI demo and unit tests (node --test)
