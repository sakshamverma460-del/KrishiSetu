# KrishiSetu | Vercel and Supabase

Use Node.js 22.12+ and run `npm ci`, `npm test`, then `npm run build`. Vercel uses the Vite preset and dist output. The tests use an isolated PGlite database and synthetic users.

## Provisioning
1. Apply the SQL file in supabase/migrations to a new Supabase project. It defines a private schema and a single authenticated RPC. The previous D1 database is separate. Do not import existing records until the new owners are mapped.
2. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel before building. Only use the publishable key. Without configuration the build is preview-only.
3. Enable email magic links in Supabase Auth. Set the Site URL and redirect allowlist to the exact production HTTPS origin including the trailing slash. Test with a verified account.
4. In the Supabase SQL editor, after verifying the account, grant administrator access using its Auth UUID. Replace the placeholder before execution.
```sql
insert into ks.staff(uid,centre) values ('<verified-auth-uuid>',null);
```
For a centre operator, substitute a supported centre name for null. Other signed-in users have farmer access. Never assign staff based on a client-supplied role.
5. Verify anonymous preview, email sign-in, isolation and payment recording on the production URL. Payments are records only. No funds move.
