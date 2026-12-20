import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [
    "@prisma/client",
    "prisma",
    "@livekit/agents",
    "@livekit/agents-plugin-sarvam",
    "@livekit/agents-plugin-silero",
    "@livekit/agents-plugin-openai",
    "@livekit/rtc-node",
    "onnxruntime-node",
  ],
};

export default nextConfig;
