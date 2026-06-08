import type { NextConfig } from "next";
// import redirectSSL from 'redirectSSL';

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false,
  allowedDevOrigins: ['10.13.100.178'],
  output: "standalone",
  // serverMiddleware: [
  //   redirectSSL.create({
  //     enabled: process.env.NODE_ENV === 'production'
  //    }),
  // ]
};

export default nextConfig;
