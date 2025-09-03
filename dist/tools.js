"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toolSpecs = exports.ToolSchemas = void 0;
exports.runTool = runTool;
const zod_1 = require("zod");
const ghl_1 = require("./ghl");
let ghl = null;
function getClient() {
    if (!ghl)
        ghl = (0, ghl_1.createDefaultGhlClient)();
    return ghl;
}
exports.ToolSchemas = {
    getContact: {
        name: "get_contact",
        description: "Get a contact by email, phone, or id from GoHighLevel",
        schema: zod_1.z.object({
            email: zod_1.z.string().email().optional().describe("Contact email"),
            phone: zod_1.z.string().optional().describe("E.164 or local format phone"),
            contactId: zod_1.z.string().optional().describe("GHL contact id"),
        }),
        handler: async (input) => {
            const params = exports.ToolSchemas.getContact.schema.parse(input);
            const contact = await getClient().getContact(params);
            return { contact };
        },
    },
    getAvailability: {
        name: "get_availability",
        description: "Get calendar availability for a time range",
        schema: zod_1.z.object({
            calendarId: zod_1.z.string().optional(),
            locationId: zod_1.z.string().optional(),
            timezone: zod_1.z.string().optional(),
            startDate: zod_1.z.string().optional(),
            endDate: zod_1.z.string().optional(),
        }),
        handler: async (input) => {
            const params = exports.ToolSchemas.getAvailability.schema.parse(input);
            const availability = await getClient().getAvailability(params);
            return { availability };
        },
    },
    createAppointment: {
        name: "create_appointment",
        description: "Create a calendar appointment for an existing contact",
        schema: zod_1.z.object({
            calendarId: zod_1.z.string(),
            locationId: zod_1.z.string(),
            contactId: zod_1.z.string(),
            startTime: zod_1.z.string(),
            endTime: zod_1.z.string(),
            title: zod_1.z.string().optional(),
            notes: zod_1.z.string().optional(),
            timezone: zod_1.z.string().optional(),
            source: zod_1.z.string().optional(),
        }),
        handler: async (input) => {
            const params = exports.ToolSchemas.createAppointment.schema.parse(input);
            const withDefaults = {
                title: "Consultation",
                source: "assistant",
                ...params,
            };
            const event = await getClient().createAppointment(withDefaults);
            return { event };
        },
    },
};
async function runTool(tool, input) {
    const def = exports.ToolSchemas[tool];
    return def.handler(input);
}
exports.toolSpecs = [
    {
        name: exports.ToolSchemas.getContact.name,
        description: exports.ToolSchemas.getContact.description,
        parameters: {
            type: "object",
            properties: {
                email: { type: "string", format: "email" },
                phone: { type: "string" },
                contactId: { type: "string" },
            },
            additionalProperties: false,
        },
    },
    {
        name: exports.ToolSchemas.getAvailability.name,
        description: exports.ToolSchemas.getAvailability.description,
        parameters: {
            type: "object",
            properties: {
                calendarId: { type: "string" },
                locationId: { type: "string" },
                timezone: { type: "string" },
                startDate: { type: "string", description: "ISO date (YYYY-MM-DD)" },
                endDate: { type: "string", description: "ISO date (YYYY-MM-DD)" },
            },
            additionalProperties: false,
        },
    },
    {
        name: exports.ToolSchemas.createAppointment.name,
        description: exports.ToolSchemas.createAppointment.description,
        parameters: {
            type: "object",
            properties: {
                calendarId: { type: "string" },
                locationId: { type: "string" },
                contactId: { type: "string" },
                startTime: { type: "string", description: "ISO 8601 datetime" },
                endTime: { type: "string", description: "ISO 8601 datetime" },
                title: { type: "string" },
                notes: { type: "string" },
                timezone: { type: "string" },
                source: { type: "string" },
            },
            required: ["calendarId", "locationId", "contactId", "startTime", "endTime"],
            additionalProperties: false,
        },
    },
];
//# sourceMappingURL=tools.js.map