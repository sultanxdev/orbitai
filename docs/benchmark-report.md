# Benchmark Report

> **Status:** No live PSTN + Sarvam STT/LLM/TTS benchmarks have been executed yet in `v0.1.0`. Do not publish latency, accuracy, or concurrency numbers until measured under the full pipeline.

## Planned Measurement Protocol

Every future benchmark entry must record:

- Git commit SHA
- Agent & workflow version
- STT / LLM / TTS provider & model versions
- Dataset version (140-scenario golden set target)
- Region, telephony carrier, hardware profile, and concurrency
- Stage-level p50 / p95 / p99 latencies (end-of-turn, STT, LLM TTFT, tool execution, TTS TTFA)
