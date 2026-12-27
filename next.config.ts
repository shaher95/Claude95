import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (local-dev Postgres) loads its WASM from node_modules at runtime,
  // so it must stay external to the server bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
