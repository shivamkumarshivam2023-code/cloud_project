CloudWise architecture diagram is architecture.png in this folder.
Browser -> Vercel Next.js frontend -> Vercel serverless API routes -> Neon Postgres.
The estimate engine is a shared TypeScript module used by API routes; no important state is stored on the server filesystem.
