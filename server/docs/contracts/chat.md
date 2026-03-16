# Chat API Contract

## POST `/chat/stream`

Streams assistant response events as `text/event-stream`.

### Request

```json
{
  "threadId": "string | null",
  "prompt": "string",
  "activeDocumentIds": ["string"]
}
```

### SSE Event Types

- `token`: incremental model token payload
- `citation`: final citation list payload
- `done`: stream completion marker
- `error`: stream failure payload
