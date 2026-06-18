/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // L'upload audio passe par une route API : on autorise des corps de requête plus volumineux.
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb",
    },
  },
};

export default nextConfig;
