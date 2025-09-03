import { z } from "zod";
export declare const ToolSchemas: {
    readonly getContact: {
        readonly name: "get_contact";
        readonly description: "Get a contact by email, phone, or id from GoHighLevel";
        readonly schema: z.ZodObject<{
            email: z.ZodOptional<z.ZodString>;
            phone: z.ZodOptional<z.ZodString>;
            contactId: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        readonly handler: (input: unknown) => Promise<{
            contact: any;
        }>;
    };
    readonly getAvailability: {
        readonly name: "get_availability";
        readonly description: "Get calendar availability for a time range";
        readonly schema: z.ZodObject<{
            calendarId: z.ZodOptional<z.ZodString>;
            locationId: z.ZodOptional<z.ZodString>;
            timezone: z.ZodOptional<z.ZodString>;
            startDate: z.ZodOptional<z.ZodString>;
            endDate: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        readonly handler: (input: unknown) => Promise<{
            availability: any;
        }>;
    };
    readonly createAppointment: {
        readonly name: "create_appointment";
        readonly description: "Create a calendar appointment for an existing contact";
        readonly schema: z.ZodObject<{
            calendarId: z.ZodString;
            locationId: z.ZodString;
            contactId: z.ZodString;
            startTime: z.ZodString;
            endTime: z.ZodString;
            title: z.ZodOptional<z.ZodString>;
            notes: z.ZodOptional<z.ZodString>;
            timezone: z.ZodOptional<z.ZodString>;
            source: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        readonly handler: (input: unknown) => Promise<{
            event: any;
        }>;
    };
};
export type ToolName = keyof typeof ToolSchemas;
export type ToolDefinition = typeof ToolSchemas[ToolName];
export type ToolInput<T extends ToolName> = z.input<typeof ToolSchemas[T]["schema"]>;
export declare function runTool<T extends ToolName>(tool: T, input: ToolInput<T>): Promise<{
    contact: any;
} | {
    availability: any;
} | {
    event: any;
}>;
export declare const toolSpecs: readonly [{
    readonly name: "get_contact";
    readonly description: "Get a contact by email, phone, or id from GoHighLevel";
    readonly parameters: {
        readonly type: "object";
        readonly properties: {
            readonly email: {
                readonly type: "string";
                readonly format: "email";
            };
            readonly phone: {
                readonly type: "string";
            };
            readonly contactId: {
                readonly type: "string";
            };
        };
        readonly additionalProperties: false;
    };
}, {
    readonly name: "get_availability";
    readonly description: "Get calendar availability for a time range";
    readonly parameters: {
        readonly type: "object";
        readonly properties: {
            readonly calendarId: {
                readonly type: "string";
            };
            readonly locationId: {
                readonly type: "string";
            };
            readonly timezone: {
                readonly type: "string";
            };
            readonly startDate: {
                readonly type: "string";
                readonly description: "ISO date (YYYY-MM-DD)";
            };
            readonly endDate: {
                readonly type: "string";
                readonly description: "ISO date (YYYY-MM-DD)";
            };
        };
        readonly additionalProperties: false;
    };
}, {
    readonly name: "create_appointment";
    readonly description: "Create a calendar appointment for an existing contact";
    readonly parameters: {
        readonly type: "object";
        readonly properties: {
            readonly calendarId: {
                readonly type: "string";
            };
            readonly locationId: {
                readonly type: "string";
            };
            readonly contactId: {
                readonly type: "string";
            };
            readonly startTime: {
                readonly type: "string";
                readonly description: "ISO 8601 datetime";
            };
            readonly endTime: {
                readonly type: "string";
                readonly description: "ISO 8601 datetime";
            };
            readonly title: {
                readonly type: "string";
            };
            readonly notes: {
                readonly type: "string";
            };
            readonly timezone: {
                readonly type: "string";
            };
            readonly source: {
                readonly type: "string";
            };
        };
        readonly required: readonly ["calendarId", "locationId", "contactId", "startTime", "endTime"];
        readonly additionalProperties: false;
    };
}];
//# sourceMappingURL=tools.d.ts.map