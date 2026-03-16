# Documents API Contract

## POST `/documents/upload`

Accepts a PDF and starts background indexing.

### Request

- `multipart/form-data`
- field: `file` (PDF)

### Response (202)

```json
{
  "documentId": "string",
  "status": "uploading"
}
```

## GET `/documents/{id}/status`

Returns upload/indexing lifecycle state.

### Response (200)

```json
{
  "documentId": "string",
  "status": "uploaded | processing | indexed | ready | failed",
  "progress": 90,
  "errorMessage": "string | null"
}
```

## GET `/documents`

Returns access-scoped document metadata list.

## GET `/documents/{id}`

Returns access-scoped single document metadata.
