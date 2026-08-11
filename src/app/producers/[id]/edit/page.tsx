import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { feedstockProducers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { updateProducer } from "@/app/actions";

export default async function EditProducerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const producerId = Number(id);
  const [producer] = await getDb()
    .select()
    .from(feedstockProducers)
    .where(eq(feedstockProducers.id, producerId));

  if (!producer) notFound();

  const updateProducerWithId = updateProducer.bind(null, producerId);

  return (
    <div className="space-y-6 max-w-md">
      <h1 className="text-xl font-semibold">Edit Producer</h1>
      <form action={updateProducerWithId} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Name</label>
          <input
            name="name"
            defaultValue={producer.name}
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
