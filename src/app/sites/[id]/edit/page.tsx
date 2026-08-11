import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { sequestrationSites } from "@/db/schema";
import { eq } from "drizzle-orm";
import { updateSite } from "@/app/actions";

export default async function EditSitePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const siteId = Number(id);
  const [site] = await getDb()
    .select()
    .from(sequestrationSites)
    .where(eq(sequestrationSites.id, siteId));

  if (!site) notFound();

  const updateSiteWithId = updateSite.bind(null, siteId);

  return (
    <div className="space-y-6 max-w-md">
      <h1 className="text-xl font-semibold">Edit Sequestration Site</h1>
      <form action={updateSiteWithId} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Name</label>
          <input
            name="name"
            defaultValue={site.name}
            required
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-neutral-900 text-white text-sm px-4 py-2 hover:bg-neutral-700"
        >
          Save
        </button>
      </form>
    </div>
  );
}
