"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assistantConfig = exports.runTool = exports.toolSpecs = exports.assistantSystemPrompt = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: process.env.NODE_ENV === "production" ? ".env" : ".env.local" });
var assistant_1 = require("./assistant");
Object.defineProperty(exports, "assistantSystemPrompt", { enumerable: true, get: function () { return assistant_1.assistantSystemPrompt; } });
var tools_1 = require("./tools");
Object.defineProperty(exports, "toolSpecs", { enumerable: true, get: function () { return tools_1.toolSpecs; } });
Object.defineProperty(exports, "runTool", { enumerable: true, get: function () { return tools_1.runTool; } });
// Example: Export a configuration object that Vapi can consume
exports.assistantConfig = {
    name: "Electrical Lead Gen Assistant",
    model: "gpt-4o-mini", // set in Vapi dashboard as needed
    systemPrompt: undefined,
    tools: undefined,
};
exports.assistantConfig.systemPrompt = require("./assistant").assistantSystemPrompt;
exports.assistantConfig.tools = require("./tools").toolSpecs;
// Optional: lightweight local test runner (node src/index.ts toolName '{"arg":"value"}')
if (require.main === module) {
    const [, , toolName, json] = process.argv;
    if (toolName) {
        const input = json ? JSON.parse(json) : {};
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const { runTool } = require("./tools");
        runTool(toolName, input)
            .then((res) => {
            console.log(JSON.stringify(res, null, 2));
        })
            .catch((err) => {
            console.error(err);
            process.exit(1);
        });
    }
    else {
        console.log("assistantConfig tools:", require("./tools").toolSpecs);
    }
}
//# sourceMappingURL=index.js.map