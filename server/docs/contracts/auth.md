# Auth API Contract

## GET `/auth/me`

Returns current authenticated user resolved from Auth0 token + local user table.

### Response (200)

```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "role": "Admin | Partner | Associate"
}
```
