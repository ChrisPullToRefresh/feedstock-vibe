import Link from "next/link";
import { getDb } from "@/db";
import { sequestrationSites } from "@/db/schema";
import { asc } from "drizzle-orm";
import { recordOutbound } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function RecordOutboundPage() {
  const sites = await getDb()
    .select()
    .from(sequestrationSites)
    .orderBy(asc(sequestrationSites.name));

  return (
    <div className="space-y-6 max-w-md">
      <div>
        <h1 className="text-xl font-semibold">Record Outbound Processed Feedstock</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Log processed material leaving the facility for a sequestration site.
        </p>
      </div>

      {sites.length === 0 ? (
        <p className="text-sm text-neutral-600">
          No sequestration sites yet.{" "}
          <Link href="/sites" className="underline">
            Add a site
          </Link>{" "}
          before recording outbound weight.
        </p>
      ) : (
        <form action={recordOutbound} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Sequestration Site
            </label>
            <select
              name="siteId"
              required
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">Select a site</option>
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              name="weightKg"
              min={1}
              step={1}
              required
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-neutral-900 text-white text-sm px-4 py-2 hover:bg-neutral-700"
          >
            Record Outbound
          </button>
        </form>
      )}
    </div>
  );
}
