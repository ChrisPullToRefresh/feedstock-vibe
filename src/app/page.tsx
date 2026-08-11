import Link from "next/link";
import { getDb } from "@/db";
import { movements, feedstockProducers, sequestrationSites } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ recorded?: string }>;
}) {
  const { recorded } = await searchParams;

  const rows = await getDb()
    .select({
      id: movements.id,
      type: movements.type,
      weightKg: movements.weightKg,
      createdAt: movements.createdAt,
      producerName: feedstockProducers.name,
      siteName: sequestrationSites.name,
    })
    .from(movements)
    .leftJoin(feedstockProducers, eq(movements.producerId, feedstockProducers.id))
    .leftJoin(sequestrationSites, eq(movements.siteId, sequestrationSites.id))
    .orderBy(desc(movements.createdAt))
    .limit(50);

  const totalIn = rows
    .filter((r) => r.type === "inbound")
    .reduce((sum, r) => sum + r.weightKg, 0);
  const totalOut = rows
    .filter((r) => r.type === "outbound")
    .reduce((sum, r) => sum + r.weightKg, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Recent feedstock movement in and out of the facility.
        </p>
      </div>

      {recorded && (
        <div className="rounded-md bg-green-50 border border-green-200 text-green-800 text-sm px-3 py-2">
          Recorded {recorded} movement.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-md border border-neutral-200 bg-white px-4 py-3">
          <div className="text-xs text-neutral-500">Total Inbound (last 50)</div>
          <div className="text-lg font-semibold">{totalIn.toLocaleString()} kg</div>
        </div>
        <div className="rounded-md border border-neutral-200 bg-white px-4 py-3">
          <div className="text-xs text-neutral-500">Total Outbound (last 50)</div>
          <div className="text-lg font-semibold">{totalOut.toLocaleString()} kg</div>
        </div>
      </div>

      <div className="flex gap-3">
        <Link
          href="/movements/inbound"
          className="rounded-md bg-neutral-900 text-white text-sm px-4 py-2 hover:bg-neutral-700"
        >
          Record Inbound
        </Link>
        <Link
          href="/movements/outbound"
          className="rounded-md border border-neutral-300 text-sm px-4 py-2 hover:bg-neutral-100"
        >
          Record Outbound
        </Link>
      </div>

      <div>
        <h2 className="text-sm font-medium text-neutral-700 mb-2">Recent Movements</h2>
        <ul className="divide-y divide-neutral-200 border border-neutral-200 rounded-md bg-white">
          {rows.length === 0 && (
            <li className="px-4 py-6 text-sm text-neutral-500">No movements recorded yet.</li>
          )}
          {rows.map((r) => (
            <li key={r.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div className="flex items-center gap-3">
                <span
                  className={
                    "inline-block rounded-full px-2 py-0.5 text-xs font-medium " +
                    (r.type === "inbound"
                      ? "bg-blue-50 text-blue-700"
                      : "bg-amber-50 text-amber-700")
                  }
                >
                  {r.type === "inbound" ? "Inbound" : "Outbound"}
                </span>
                <span>{r.type === "inbound" ? r.producerName : r.siteName}</span>
              </div>
              <div className="flex items-center gap-4 text-neutral-500">
                <span>{r.weightKg.toLocaleString()} kg</span>
                <span className="text-xs">
                  {new Date(r.createdAt).toLocaleString()}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
