import { createLogger } from "@real-estate-voice-ai/observability";
import { createApiApp } from "./app.js";

const port = Number(process.env.API_PORT ?? 4000);
const logger = createLogger("control-plane-api");
const app = createApiApp();

app.listen(port, () => {
  logger.info("api_listening", { port });
});
