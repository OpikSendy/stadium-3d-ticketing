# GarudaFutsal 3D (`stadium-3d-ticketing`) — Engineering & `/teamwork` Contract

## 1. Mandatory `/teamwork` & Multi-Agent Sharding Contract
Proyek ini adalah aplikasi eksplorasi arsitektur & ticketing stadion 3D real-time (**Next.js 16 + React 19 + Bun + Three.js `@react-three/fiber` + Express 5**). Sesuai kontrak global user:
1. **Plan-First -> `/teamwork` Execution**:
   - Seluruh pengembangan lintas-zona 3D wajib diawali dokumen rancangan presisi (koordinat `(x, y, z)`, elevasi, dan batas kolisi) dan dieksekusi menggunakan **`/teamwork`** (atau *parallel sharded subagents* via `invoke_subagent` jika dijalankan langsung).
   - **Dilarang keras** menjalankan edit monolitik semua komponen 3D + berulang kali *rebuild* di dalam satu agent tunggal yang membuat *context window* membengkak.
2. **Strict File-Ownership Matrix (Zero Merge/Edit Collision)**:
   - **Stage A — Structural Core & Collision (`Lead Structural Agent`)**: `backend/src/stadium/geometry.ts`, `frontend/src/components/IndoorArenaMesh.tsx`, `frontend/src/components/ArenaCollisionBounds.ts`, `frontend/src/components/StadiumScene3D.tsx`. *(Wajib selesai lebih dulu sebagai kontrak koordinat bagi worker paralel).*
   - **Stage B1 — Concourse, Gates, Sky-Lounge & Corner Assets (`Interior Hospitality Worker`)**: `frontend/src/components/ArenaLobbyAndUnderStandMesh.tsx`, `frontend/src/components/ArenaMainUpgradesMesh.tsx`, `frontend/src/components/ArenaSkyVipRestoMesh.tsx`.
   - **Stage B2 — West Player Hub, Lockers & Security (`Back-of-House Worker`)**: `frontend/src/components/ArenaBackOfHouseMesh.tsx`, `frontend/src/components/ArenaCorridorsMesh.tsx`, `frontend/src/components/ArenaLockerSuiteMesh.tsx`, `frontend/src/components/ArenaRecoverySpaMesh.tsx`, `frontend/src/components/ArenaSecurityCenterMesh.tsx`.
   - **Stage B3 — Exterior Facade, Campus Parking & HUD (`Exterior & UI Worker`)**: `frontend/src/components/ArenaExteriorCampusMesh.tsx`, `frontend/src/components/ArenaMiniMap.tsx`, `frontend/src/app/page.tsx`.
   - **Stage C — Build, E2E & Live WebGL Visual Verification (`QA & Render Verifier`)**: `scripts/verify_v*_complete_stadium.py` + `bun test` + `bun run build` + inspeksi visual `read_file` terhadap mockup referensi.

## 2. Prototype Fidelity & Anti-Boxy 3D Craftsmanship
- **1:1 Mockup Fidelity**: Implementasi geometri Three.js wajib menjadi **prototipe fungsional nyata** yang sesuai proporsi, tata ruang, dan detail material pada mockup konsep yang telah disetujui user (bukan sekadar kotak placeholder kasar).
- **Zero Z-Fighting & Zero Clipping**: Setiap lapisan lantai/jalan memiliki selisih elevasi eksplisit minimal `8–15mm`; setiap dinding dalam ruangan wajib berada di dalam batas dinding struktural utama.
- **Calm Architectural Palette**: Gunakan batu pracetak arena (`#dad5cd` / `#e5e0d8`), kayu oak/walnut hangat (`#a87c51` / `#6b462b`), kaca arsitektural bening bermullion tipis, dan pencahayaan hangat `3000K` — dilarang keras menggunakan gradien ungu/neon mencolok.
