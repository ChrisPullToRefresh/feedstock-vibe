"use server";

import { getDb } from "@/db";
import { feedstockProducers, sequestrationSites, movements } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function requireName(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Name is required");
  return name;
}

// Feedstock producers

export async function createProducer(formData: FormData) {
  const name = requireName(formData);
  await getDb().insert(feedstockProducers).values({ name });
  revalidatePath("/producers");
  redirect("/producers");
}

export async function updateProducer(id: number, formData: FormData) {
  const name = requireName(formData);
  await getDb().update(feedstockProducers).set({ name }).where(eq(feedstockProducers.id, id));
  revalidatePath("/producers");
  redirect("/producers");
}

export async function deleteProducer(formData: FormData) {
  const id = Number(formData.get("id"));
  try {
    await getDb().delete(feedstockProducers).where(eq(feedstockProducers.id, id));
  } catch {
    redirect("/producers?error=" + encodeURIComponent("Can't delete a producer with recorded movements."));
  }
  revalidatePath("/producers");
  redirect("/producers");
}

// Sequestration sites

export async function createSite(formData: FormData) {
  const name = requireName(formData);
  await getDb().insert(sequestrationSites).values({ name });
  revalidatePath("/sites");
  redirect("/sites");
}

export async function updateSite(id: number, formData: FormData) {
  const name = requireName(formData);
  await getDb().update(sequestrationSites).set({ name }).where(eq(sequestrationSites.id, id));
  revalidatePath("/sites");
  redirect("/sites");
}

export async function deleteSite(formData: FormData) {
  const id = Number(formData.get("id"));
  try {
    await getDb().delete(sequestrationSites).where(eq(sequestrationSites.id, id));
  } catch {
    redirect("/sites?error=" + encodeURIComponent("Can't delete a site with recorded movements."));
  }
  revalidatePath("/sites");
  redirect("/sites");
}

// Movements

export async function recordInbound(formData: FormData) {
  const weightKg = Number(formData.get("weightKg"));
  const producerId = Number(formData.get("producerId"));
  if (!weightKg || weightKg <= 0) throw new Error("Weight must be a positive number");
  if (!producerId) throw new Error("Producer is required");

  await getDb().insert(movements).values({ type: "inbound", weightKg, producerId });
  revalidatePath("/");
  redirect("/?recorded=inbound");
}

export async function recordOutbound(formData: FormData) {
  const weightKg = Number(formData.get("weightKg"));
  const siteId = Number(formData.get("siteId"));
  if (!weightKg || weightKg <= 0) throw new Error("Weight must be a positive number");
  if (!siteId) throw new Error("Sequestration site is required");

  await getDb().insert(movements).values({ type: "outbound", weightKg, siteId });
  revalidatePath("/");
  redirect("/?recorded=outbound");
}
