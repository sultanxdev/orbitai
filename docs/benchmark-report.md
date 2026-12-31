# Benchmark Report

> **Offline Eval:** Ready (`npm run eval:scenarios` runs `benchmarks/run-eval.ts` against 20 Hinglish real estate scenarios in `benchmarks/datasets/golden-scenarios.json`).
> **Live PSTN + Sarvam Latency:** Not executed yet — requires live `LIVEKIT_*`, `SARVAM_API_KEY`, and SIP trunk credentials. Do not publish latency or accuracy SLAs until measured under the full live pipeline.

## Planned Live Measurement Protocol

Every future live benchmark entry must record:

- Git commit SHA
- Agent & workflow version
- STT / LLM / TTS provider & model versions
- Dataset version (`benchmarks/datasets/golden-scenarios.json`, 20 starter scenarios → expand to 140-scenario target)
- Region, telephony carrier, hardware profile, and concurrency
- Stage-level p50 / p95 / p99 latencies (end-of-turn, STT, LLM TTFT, tool execution, TTS TTFA)
