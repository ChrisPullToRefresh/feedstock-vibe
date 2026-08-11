import Link from "next/link";
import { getDb } from "@/db";
import { sequestrationSites } from "@/db/schema";
import { desc } from "drizzle-orm";
import { createSite, deleteSite } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function SitesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const sites = await getDb()
    .select()
    .from(sequestrationSites)
    .orderBy(desc(sequestrationSites.createdAt));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold">Sequestration Sites</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Sites receive processed feedstock leaving the facility.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 text-red-800 text-sm px-3 py-2">
          {error}
        </div>
      )}

      <form action={createSite} className="flex gap-2">
        <input
          name="name"
          placeholder="New site name"
          required
          className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-neutral-900 text-white text-sm px-4 py-2 hover:bg-neutral-700"
        >
          Add Site
        </button>
      </form>

      <ul className="divide-y divide-neutral-200 border border-neutral-200 rounded-md bg-white">
        {sites.length === 0 && (
          <li className="px-4 py-6 text-sm text-neutral-500">No sequestration sites yet.</li>
        )}
        {sites.map((s) => (
          <li key={s.id} className="flex items-center justify-between px-4 py-3">
            <span className="text-sm">{s.name}</span>
            <div className="flex items-center gap-3 text-sm">
              <Link href={`/sites/${s.id}/edit`} className="text-neutral-600 hover:text-neutral-900">
                Edit
              </Link>
              <form action={deleteSite}>
                <input type="hidden" name="id" value={s.id} />
                <button type="submit" className="text-red-600 hover:text-red-800">
                  Delete
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
