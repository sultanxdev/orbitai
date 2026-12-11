# Call Lifecycle

1. `ringing` — Inbound SIP call arrives at LiveKit SIP trunk; `resolveDidToTenant` maps E.164 DID to an active tenant deployment. Unknown/suspended DIDs fail closed.
2. `accepted` — Unique `call_id` and LiveKit room created; immutable `workflow_version` pinned to the session.
3. `active` — Approved greeting + AI/recording disclosure spoken first. Conversation loop runs `Audio -> STT -> VoiceCallController -> TenantToolGateway -> TTS`.
4. `handed_off` — Caller requests a human or uncertainty/complaint triggers transfer. Failed/unanswered transfer triggers `create_callback_task`.
5. `ended` / `failed` — Final state persisted; post-call worker asynchronously dispatches CRM outbox jobs and records usage.
