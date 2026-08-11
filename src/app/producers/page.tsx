import Link from "next/link";
import { getDb } from "@/db";
import { feedstockProducers } from "@/db/schema";
import { desc } from "drizzle-orm";
import { createProducer, deleteProducer } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function ProducersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const producers = await getDb()
    .select()
    .from(feedstockProducers)
    .orderBy(desc(feedstockProducers.createdAt));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold">Feedstock Producers</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Producers supply feedstock that moves into the facility.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 text-red-800 text-sm px-3 py-2">
          {error}
        </div>
      )}

      <form action={createProducer} className="flex gap-2">
        <input
          name="name"
          placeholder="New producer name"
          required
          className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-neutral-900 text-white text-sm px-4 py-2 hover:bg-neutral-700"
        >
          Add Producer
        </button>
      </form>

      <ul className="divide-y divide-neutral-200 border border-neutral-200 rounded-md bg-white">
        {producers.length === 0 && (
          <li className="px-4 py-6 text-sm text-neutral-500">No producers yet.</li>
        )}
        {producers.map((p) => (
          <li key={p.id} className="flex items-center justify-between px-4 py-3">
            <span className="text-sm">{p.name}</span>
            <div className="flex items-center gap-3 text-sm">
              <Link href={`/producers/${p.id}/edit`} className="text-neutral-600 hover:text-neutral-900">
                Edit
              </Link>
              <form action={deleteProducer}>
                <input type="hidden" name="id" value={p.id} />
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
