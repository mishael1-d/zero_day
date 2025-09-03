"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GhlClient = exports.CreateAppointmentSchema = exports.AvailabilityQuerySchema = exports.ContactQuerySchema = void 0;
exports.createDefaultGhlClient = createDefaultGhlClient;
const zod_1 = require("zod");
const dotenv_1 = __importDefault(require("dotenv"));
const undici_1 = require("undici");
dotenv_1.default.config({ path: process.env.NODE_ENV === "production" ? ".env" : ".env.local" });
const GHL_API_BASE = "https://services.leadconnectorhq.com"; // GoHighLevel v2
exports.ContactQuerySchema = zod_1.z.object({
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().optional(),
    contactId: zod_1.z.string().optional(),
});
exports.AvailabilityQuerySchema = zod_1.z.object({
    calendarId: zod_1.z.string().optional(),
    locationId: zod_1.z.string().optional(),
    timezone: zod_1.z.string().optional(),
    startDate: zod_1.z.string().optional(), // ISO date
    endDate: zod_1.z.string().optional(), // ISO date
});
exports.CreateAppointmentSchema = zod_1.z.object({
    calendarId: zod_1.z.string(),
    locationId: zod_1.z.string(),
    contactId: zod_1.z.string(),
    startTime: zod_1.z.string(), // ISO datetime
    endTime: zod_1.z.string(), // ISO datetime
    source: zod_1.z.string().default("assistant"),
    title: zod_1.z.string().default("Consultation"),
    notes: zod_1.z.string().optional(),
    timezone: zod_1.z.string().optional(),
});
class GhlClient {
    apiKey;
    locationId;
    defaultCalendarId;
    defaultTimezone;
    constructor(options = {}) {
        this.apiKey = options.apiKey || process.env.GHL_API_KEY || "";
        if (!this.apiKey) {
            throw new Error("Missing GHL_API_KEY in env or constructor");
        }
        this.locationId = options.locationId || process.env.GHL_LOCATION_ID;
        this.defaultCalendarId = options.defaultCalendarId || process.env.CALENDAR_ID;
        this.defaultTimezone = options.defaultTimezone || process.env.TIMEZONE || "America/New_York";
    }
    async request(path, init, query) {
        const url = new URL(path, GHL_API_BASE);
        if (query) {
            for (const [key, value] of Object.entries(query)) {
                if (value !== undefined && value !== "")
                    url.searchParams.set(key, String(value));
            }
        }
        const resp = await (0, undici_1.fetch)(url, {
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
        if (resp.status === 204)
            return undefined;
        return (await resp.json());
    }
    async getContact(query) {
        exports.ContactQuerySchema.parse(query);
        if (query.contactId) {
            try {
                const data = await this.request(`/contacts/${query.contactId}`);
                return data?.contact || data || null;
            }
            catch (err) {
                return null;
            }
        }
        if (!query.email && !query.phone)
            return null;
        const data = await this.request(`/contacts/`, undefined, {
            locationId: this.locationId,
            query: query.email || query.phone,
        });
        const contacts = data?.contacts || data?.items || [];
        if (!contacts.length)
            return null;
        if (query.email) {
            const exact = contacts.find(c => c.email && c.email.toLowerCase() === query.email.toLowerCase());
            if (exact)
                return exact;
        }
        if (query.phone) {
            const digits = query.phone.replace(/\D/g, "");
            const exact = contacts.find(c => (c.phone || "").replace(/\D/g, "") === digits);
            if (exact)
                return exact;
        }
        return contacts[0];
    }
    async getAvailability(params) {
        exports.AvailabilityQuerySchema.parse(params);
        const calendarId = params.calendarId || this.defaultCalendarId;
        const locationId = params.locationId || this.locationId;
        if (!calendarId)
            throw new Error("Missing calendarId");
        if (!locationId)
            throw new Error("Missing locationId");
        const timezone = params.timezone || this.defaultTimezone;
        const query = {
            calendarId,
            locationId,
            timezone,
            startDate: params.startDate,
            endDate: params.endDate,
        };
        return this.request(`/calendars/availability`, undefined, query);
    }
    async createAppointment(input) {
        const data = exports.CreateAppointmentSchema.parse({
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
        return this.request(`/calendars/events`, { method: "POST", body: JSON.stringify(body) });
    }
}
exports.GhlClient = GhlClient;
function createDefaultGhlClient() {
    return new GhlClient({});
}
//# sourceMappingURL=ghl.js.map