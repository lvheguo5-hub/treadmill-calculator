import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  output: "export",
  outputFileTracingRoot: projectRoot,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
