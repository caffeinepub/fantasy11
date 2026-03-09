# Specification

## Summary
**Goal:** Deliver a Dream11-style fantasy sports MVP with Internet Identity authentication, core match/contest/team flows, a Motoko-backed data model with persistence, basic scoring + leaderboard, and a consistent non-blue/purple visual theme.

**Planned changes:**
- Add Internet Identity sign-in/sign-out and display signed-out/signing-in/signed-in states with a stable user identifier.
- Implement a single Motoko-actor backend data model + APIs for matches, players, contests, user entries (teams), scoring rules, and persistence via stable variables.
- Build frontend flows: Match Lobby, Contest Lobby, Team Builder, My Contests/Entries, and Contest Leaderboard.
- Enforce Dream11-style team constraints (team size, budget cap, role min/max) with validation in both frontend and backend (structured backend errors).
- Add admin-only backend methods to (1) seed demo data idempotently and (2) submit/update player stats for scoring and leaderboards.
- Apply a coherent Tailwind + shadcn-based theme and shared layout/navigation (English UI text; avoid blue/purple as primary colors).
- Add and render required static image assets from `frontend/public/assets/generated` (no backend image serving).

**User-visible outcome:** Users can browse matches and contests, sign in with Internet Identity to create/join contests by submitting a valid fantasy team, view their entries, and see contest leaderboards once admin stats are provided; the app has a consistent fantasy-sports UI theme and includes a header logo and a lobby/landing hero image.
