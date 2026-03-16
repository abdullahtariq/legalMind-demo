# Citation Payload Contract

Citations are currently returned as part of `/chat/stream` `citation` event payload.

### Citation item shape

```json
{
  "citation_id": "string",
  "document_id": "string",
  "filename": "string",
  "page_number": 1,
  "chunk_index": 0,
  "snippet": "string"
}
```
