import { z } from "zod";
import { setTimeout as delay } from "timers/promises";
import dotenv from "dotenv";
import { fetch } from "undici";

dotenv.config({ path: process.env.NODE_ENV === "production" ? ".env" : ".env.local" });

const GHL_API_BASE = "https://services.leadconnectorhq.com"; // GoHighLevel v2

export const ContactQuerySchema = z.object({
  email: z.string().email().optional(),
  phone: z.string().optional(),
  contactId: z.string().optional(),
});

export type ContactQuery = z.infer<typeof ContactQuerySchema>;

export const AvailabilityQuerySchema = z.object({
  calendarId: z.string().optional(),
  locationId: z.string().optional(),
  timezone: z.string().optional(),
  startDate: z.string().optional(), // ISO date
  endDate: z.string().optional(),   // ISO date
});

export type AvailabilityQuery = z.infer<typeof AvailabilityQuerySchema>;

export const CreateAppointmentSchema = z.object({
  calendarId: z.string(),
  locationId: z.string(),
  contactId: z.string(),
  startTime: z.string(), // ISO datetime
  endTime: z.string(),    // ISO datetime
  source: z.string().default("assistant"),
  title: z.string().default("Consultation"),
  notes: z.string().optional(),
  timezone: z.string().optional(),
});

export type CreateAppointment = z.infer<typeof CreateAppointmentSchema>;

export interface GhlClientOptions {
  apiKey?: string;
  locationId?: string;
  defaultCalendarId?: string;
  defaultTimezone?: string;
}

export class GhlClient {
  private readonly apiKey: string;
  private readonly locationId?: string;
  private readonly defaultCalendarId?: string;
  private readonly defaultTimezone?: string;

  constructor(options: GhlClientOptions = {}) {
    this.apiKey = options.apiKey || process.env.GHL_API_KEY || "";
    if (!this.apiKey) {
      throw new Error("Missing GHL_API_KEY in env or constructor");
    }
    this.locationId = options.locationId || process.env.GHL_LOCATION_ID;
    this.defaultCalendarId = options.defaultCalendarId || process.env.CALENDAR_ID;
    this.defaultTimezone = options.defaultTimezone || process.env.TIMEZONE || "America/New_York";
  }

  private async request<T>(path: string, init?: RequestInit, query?: Record<string, string | number | undefined>): Promise<T> {
    const url = new URL(path, GHL_API_BASE);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
      }
    }
    const resp = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
        Version: "2021-07-28",
        ...init?.headers,
      },
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`GHL request failed ${resp.status}: ${text}`);
    }
    if (resp.status === 204) return undefined as unknown as T;
    return (await resp.json()) as T;
  }

  async getContact(query: ContactQuery): Promise<any | null> {
    ContactQuerySchema.parse(query);
    if (query.contactId) {
      try {
        const data = await this.request<any>(`/contacts/${query.contactId}`);
        return data?.contact || data || null;
      } catch (err) {
        return null;
      }
    }
    if (!query.email && !query.phone) return null;
    const data = await this.request<any>(`/contacts/`, undefined, {
      locationId: this.locationId,
      query: query.email || query.phone,
    });
    const contacts: any[] = data?.contacts || data?.items || [];
    if (!contacts.length) return null;
    if (query.email) {
      const exact = contacts.find(c => c.email && c.email.toLowerCase() === query.email!.toLowerCase());
      if (exact) return exact;
    }
    if (query.phone) {
      const digits = query.phone.replace(/\D/g, "");
      const exact = contacts.find(c => (c.phone || "").replace(/\D/g, "") === digits);
      if (exact) return exact;
    }
    return contacts[0];
  }

  async getAvailability(params: AvailabilityQuery): Promise<any> {
    AvailabilityQuerySchema.parse(params);
    const calendarId = params.calendarId || this.defaultCalendarId;
    const locationId = params.locationId || this.locationId;
    if (!calendarId) throw new Error("Missing calendarId");
    if (!locationId) throw new Error("Missing locationId");
    const timezone = params.timezone || this.defaultTimezone;
    const query = {
      calendarId,
      locationId,
      timezone,
      startDate: params.startDate,
      endDate: params.endDate,
    };
    return this.request<any>(`/calendars/availability`, undefined, query);
  }

  async createAppointment(input: CreateAppointment): Promise<any> {
    const data = CreateAppointmentSchema.parse({
      timezone: this.defaultTimezone,
      ...input,
    });
    const body = {
      calendarId: data.calendarId,
      locationId: data.locationId,
      contactId: data.contactId,
      startTime: data.startTime,
      endTime: data.endTime,
      timezone: data.timezone,
      source: data.source,
      title: data.title,
      notes: data.notes,
    };
    return this.request<any>(`/calendars/events`, { method: "POST", body: JSON.stringify(body) });
  }
}

export function createDefaultGhlClient(): GhlClient {
  return new GhlClient({});
}

