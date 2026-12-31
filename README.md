# lathikka-portfolio
Personal Portfolio Website - Lathikka Nehru

## Contact form backend

The existing portfolio is deployed as a static site on Netlify. Contact form submissions are handled by a Netlify Function and stored in Supabase; the Supabase service-role key is only used on the server and must never be added to client-side code.

### Configure Supabase

1. Create a Supabase project and open its SQL Editor.
2. Run [`supabase/contact_submissions.sql`](supabase/contact_submissions.sql) to create the persistent submissions table with row-level security enabled.
3. Copy the project URL and the `service_role` API key from the Supabase project API settings.

### Configure Netlify

In the Netlify site’s environment variables, set:

- `SUPABASE_URL` to the project URL.
- `SUPABASE_SERVICE_ROLE_KEY` to the server-only `service_role` key. Do not expose this key in the site or commit it.
- `CONTACT_ADMIN_TOKEN` to a long, random secret. For example, generate one with `openssl rand -hex 32`.

Deploy the repository on Netlify. Its build command copies the existing HTML, CSS, and JavaScript into the publish directory and bundles the function; no frontend framework or client-side database key is required. For local testing, copy `.env.example` to `.env`, fill in the values, and run the site with the Netlify CLI (`netlify dev`).

### Read saved submissions

The private endpoint `GET /.netlify/functions/contact-submissions` returns the newest saved messages (50 by default, maximum 100 per request). Use the admin token only from a trusted environment, never from the public website:

```sh
curl 'https://YOUR_SITE/.netlify/functions/contact-submissions?limit=50&offset=0' \
  -H 'Authorization: Bearer YOUR_CONTACT_ADMIN_TOKEN'
```

The response includes `submissions`, `limit`, `offset`, and `total`. Use increasing offsets to page through older records. The endpoint returns personal contact details, so do not publish or embed its token in browser code.
