import dotenv from "dotenv";
dotenv.config({ path: process.env.NODE_ENV === "production" ? ".env" : ".env.local" });

export { assistantSystemPrompt } from "./assistant";
export { toolSpecs, runTool } from "./tools";

// Example: Export a configuration object that Vapi can consume
export const assistantConfig = {
  name: "Electrical Lead Gen Assistant",
  model: "gpt-4o-mini", // set in Vapi dashboard as needed
  systemPrompt: undefined as unknown as string,
  tools: undefined as unknown as any,
};

assistantConfig.systemPrompt = require("./assistant").assistantSystemPrompt;
assistantConfig.tools = require("./tools").toolSpecs;

// Optional: lightweight local test runner (node src/index.ts toolName '{"arg":"value"}')
if (require.main === module) {
  const [, , toolName, json] = process.argv;
  if (toolName) {
    const input = json ? JSON.parse(json) : {};
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { runTool } = require("./tools");
    runTool(toolName, input)
      .then((res: unknown) => {
        console.log(JSON.stringify(res, null, 2));
      })
      .catch((err: unknown) => {
        console.error(err);
        process.exit(1);
      });
  } else {
    console.log("assistantConfig tools:", require("./tools").toolSpecs);
  }
}

