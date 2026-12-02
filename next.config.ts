import type { NextConfig } from "next";
import { landingOnly, landingRoutes } from "./src/lib/landing-navigation";

const nextConfig: NextConfig = {
  async redirects() {
    if (!landingOnly) return [];
    return [
      ...Object.entries(landingRoutes).map(([path, section]) => ({
        source: `${path}/:rest*`,
        destination: `/#${section}`,
        permanent: false,
      })),
      {
        source: "/:path((?!_next(?:/|$)|images(?:/|$)|logo(?:/|$)|api(?:/|$))[^.]+)",
        destination: "/",
        permanent: false,
      },
    ];
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/cloudinary-loader.ts",
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com", pathname: "/dj4rfocct/**" }],
  },
};
export default nextConfig;
