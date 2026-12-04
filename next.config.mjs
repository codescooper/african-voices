/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Serveur autonome pour l'image Docker (deploy/kvm4).
  output: "standalone",
  // L'upload audio passe par une route API : on autorise des corps de requête plus volumineux.
  experimental: {
    serverActions: {
      bodySizeLimit: "25mb",
    },
  },
};

export default nextConfig;
