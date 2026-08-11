import Link from "next/link";
import { getDb } from "@/db";
import { feedstockProducers } from "@/db/schema";
import { asc } from "drizzle-orm";
import { recordInbound } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function RecordInboundPage() {
  const producers = await getDb()
    .select()
    .from(feedstockProducers)
    .orderBy(asc(feedstockProducers.name));

  return (
    <div className="space-y-6 max-w-md">
      <div>
        <h1 className="text-xl font-semibold">Record Inbound Feedstock</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Log feedstock arriving at the facility for processing.
        </p>
      </div>

      {producers.length === 0 ? (
        <p className="text-sm text-neutral-600">
          No feedstock producers yet.{" "}
          <Link href="/producers" className="underline">
            Add a producer
          </Link>{" "}
          before recording inbound weight.
        </p>
      ) : (
        <form action={recordInbound} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Feedstock Producer
            </label>
            <select
              name="producerId"
              required
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">Select a producer</option>
              {producers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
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
            Record Inbound
          </button>
        </form>
      )}
    </div>
  );
}
