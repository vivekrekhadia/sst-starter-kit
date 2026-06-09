/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow the Next.js app to import from workspace packages
  transpilePackages: ["@sst-base-template/core"],
};

export default nextConfig;
