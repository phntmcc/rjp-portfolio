# Security

## Reporting a vulnerability

Please email robbie@robbiejpatterson.com with a description of the issue, steps to reproduce it and the affected URL or file. Please don't open a public issue for a security problem. I'll reply as soon as I can and credit you once it's fixed, if you'd like.

## How photo uploads are protected

Only allowlisted admin accounts can upload. Every admin API route checks the Supabase access token and the email allowlist on the server. The browser shrinks and re-encodes each photo before upload, so the original camera file is never sent. It PUTs the result to a one-time signed URL that can only create a new file at a random path in a staging folder that the public can't list. The server checks the file's size before downloading it, accepts only real JPEGs (checked by magic bytes) and decodes them with pixel and truncation limits. It then publishes re-encoded copies with no embedded metadata. Camera settings are kept, but GPS location is never read or stored. Database and storage writes happen only on the server with the service key. Public visitors can read only the published columns and image folders. Unprocessed uploads are deleted by a daily cleanup job.
