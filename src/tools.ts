import { z } from "zod";
import { createDefaultGhlClient, GhlClient } from "./ghl";

let ghl: GhlClient | null = null;
function getClient(): GhlClient {
  if (!ghl) ghl = createDefaultGhlClient();
  return ghl;
}

export const ToolSchemas = {
  getContact: {
    name: "get_contact",
    description: "Get a contact by email, phone, or id from GoHighLevel",
    schema: z.object({
      email: z.string().email().optional().describe("Contact email"),
      phone: z.string().optional().describe("E.164 or local format phone"),
      contactId: z.string().optional().describe("GHL contact id"),
    }),
    handler: async (input: unknown) => {
      const params = ToolSchemas.getContact.schema.parse(input);
      const contact = await getClient().getContact(params);
      return { contact };
    },
  },
  getAvailability: {
    name: "get_availability",
    description: "Get calendar availability for a time range",
    schema: z.object({
      calendarId: z.string().optional(),
      locationId: z.string().optional(),
      timezone: z.string().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
    }),
    handler: async (input: unknown) => {
      const params = ToolSchemas.getAvailability.schema.parse(input);
      const availability = await getClient().getAvailability(params);
      return { availability };
    },
  },
  createAppointment: {
    name: "create_appointment",
    description: "Create a calendar appointment for an existing contact",
    schema: z.object({
      calendarId: z.string(),
      locationId: z.string(),
      contactId: z.string(),
      startTime: z.string(),
      endTime: z.string(),
      title: z.string().optional(),
      notes: z.string().optional(),
      timezone: z.string().optional(),
      source: z.string().optional(),
    }),
    handler: async (input: unknown) => {
      const params = ToolSchemas.createAppointment.schema.parse(input);
      const withDefaults = {
        title: "Consultation",
        source: "assistant",
        ...params,
      };
      const event = await getClient().createAppointment(withDefaults as any);
      return { event };
    },
  },
} as const;

export type ToolName = keyof typeof ToolSchemas;
export type ToolDefinition = typeof ToolSchemas[ToolName];
export type ToolInput<T extends ToolName> = z.input<typeof ToolSchemas[T]["schema"]>;

export async function runTool<T extends ToolName>(tool: T, input: ToolInput<T>) {
  const def = ToolSchemas[tool];
  return def.handler(input);
}

export const toolSpecs = [
  {
    name: ToolSchemas.getContact.name,
    description: ToolSchemas.getContact.description,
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
    name: ToolSchemas.getAvailability.name,
    description: ToolSchemas.getAvailability.description,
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
    name: ToolSchemas.createAppointment.name,
    description: ToolSchemas.createAppointment.description,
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
] as const;

