Vapi Assistant with GoHighLevel Tools

Setup
- Copy .env.example to .env.local and fill values:
  - VAPI_API_KEY
  - GHL_API_KEY
  - GHL_LOCATION_ID
  - CALENDAR_ID
  - TIMEZONE (e.g., America/New_York)

Install
```
npm install
```

Build/Run
```
npm run build
npm start
```

Exports
- `assistantSystemPrompt`: Embedded outbound script with explicit tool usage.
- `toolSpecs`: JSON tool schemas for get_contact, get_availability, create_appointment.
- `runTool(name, input)`: Executes the corresponding tool.

Quick test
```
node dist/index.js get_contact '{"email":"test@example.com"}'
```

Integrate in Vapi
- Register tools using `toolSpecs`.
- Use `assistantSystemPrompt` as the system prompt so the model understands when to call tools.
