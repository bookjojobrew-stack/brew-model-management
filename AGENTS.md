<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep database-permission regression checks as read-only SQL under `tests/` so deployed grants and RLS can be verified without modifying agency records.

- Public forms use shared client-safe Zod schemas and server-side insert-plus-notification functions; direct public inserts are denied to prevent email-only abuse and ownership spoofing.
- Submission photo batches store hashed one-use capabilities; application photo paths must belong to the claimed batch so callers cannot reference another applicant's files.
- Email and authentication links use the configured trusted site origin, never request headers, to prevent poisoned approval links.
- Public portal RPC wrappers run as invoker and delegate to checked private-schema implementations to preserve portal permissions without exposing privileged implementations.
- Public form limits share an atomic, server-only rolling-hour database claim across email and edge-supplied visitor IP keys; never trust client-supplied IP values.
- Share-image metadata lives on leaf routes through the SEO helper, not the root, to prevent parent tags overriding page-specific previews.
- Model share images use a stable public server route that checks current publication and archival state and resolves only that model's own cover or first photo; responses must not be cached after visibility changes.
- Supabase image transformations are not on this plan; resize with Photon via `src/lib/image-resize.server.ts`, which imports the wasm with `?module` (see the `photon-wasm-module` plugin in `vite.config.ts`) because the package's default Workers entry crashes under Nitro's wasm handling.
- Public model photos use stable `/api/public/model-photo?w=560|1200&p=<path>` URLs from `modelPhotoUrl`, never per-visit signed links; the route only serves image files in the folder of a currently published, non-archived model and caches for one hour, matching the old signed-link lifetime.
- The home page loader is not awaited: it loads only the 12 board models, 3 new faces and 4 work covers through `getHomeContent`, and the sections stream in behind the hero.
