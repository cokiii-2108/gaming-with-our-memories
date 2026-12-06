import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.139"],
  serverExternalPackages: ["firebase-admin"],
};

export default nextConfig;
