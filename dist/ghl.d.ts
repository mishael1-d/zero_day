import { z } from "zod";
export declare const ContactQuerySchema: z.ZodObject<{
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    contactId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type ContactQuery = z.infer<typeof ContactQuerySchema>;
export declare const AvailabilityQuerySchema: z.ZodObject<{
    calendarId: z.ZodOptional<z.ZodString>;
    locationId: z.ZodOptional<z.ZodString>;
    timezone: z.ZodOptional<z.ZodString>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type AvailabilityQuery = z.infer<typeof AvailabilityQuerySchema>;
export declare const CreateAppointmentSchema: z.ZodObject<{
    calendarId: z.ZodString;
    locationId: z.ZodString;
    contactId: z.ZodString;
    startTime: z.ZodString;
    endTime: z.ZodString;
    source: z.ZodDefault<z.ZodString>;
    title: z.ZodDefault<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
    timezone: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export type CreateAppointment = z.infer<typeof CreateAppointmentSchema>;
export interface GhlClientOptions {
    apiKey?: string;
    locationId?: string;
    defaultCalendarId?: string;
    defaultTimezone?: string;
}
export declare class GhlClient {
    private readonly apiKey;
    private readonly locationId?;
    private readonly defaultCalendarId?;
    private readonly defaultTimezone?;
    constructor(options?: GhlClientOptions);
    private request;
    getContact(query: ContactQuery): Promise<any | null>;
    getAvailability(params: AvailabilityQuery): Promise<any>;
    createAppointment(input: CreateAppointment): Promise<any>;
}
export declare function createDefaultGhlClient(): GhlClient;
//# sourceMappingURL=ghl.d.ts.map