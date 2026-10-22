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
