/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep the client bundle lean for low-data users.
  experimental: {
    optimizePackageImports: ["@supabase/ssr"],
  },
};

export default nextConfig;
