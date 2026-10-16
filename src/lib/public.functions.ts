export const listPublicCastings = createServerFn({ method: "GET" })
  .inputValidator((data?: { country?: string }) => ({ country: data?.country ?? null }))
  .handler(async ({ data }) => {
    const client = publicClient();
    let q = client
      .from("castings")
      .select("id, title, client, location, country, casting_date, end_date, criteria, description")
      .eq("published", true)
      .order("casting_date", { ascending: true });
    if (data.country) q = q.eq("country", data.country);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });
