import { useSyncExternalStore } from "react";

export type DonorStatus = "prospect" | "pledged" | "received" | "thanked";

export type Donor = {
  id: string;
  name: string;
  email: string;
  phone: string;
  kind: "individual" | "organisation";
  status: DonorStatus;
  amount: number;
  currency: "TZS" | "USD" | "EUR" | "GBP";
  designation: string;
  date: string;
  note: string;
  createdAt: string;
  updatedAt: string;
};

const KEY = "ulf.donors.v1";
const listeners = new Set<() => void>();
let cache: Donor[] = read();

function read(): Donor[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Donor[]) : [];
  } catch {
    return [];
  }
}

function persist(next: Donor[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    return { ok: true as const };
  } catch {
    return { ok: false as const, error: "Browser storage is full. Export and remove old records first." };
  }
}

function commit(next: Donor[]) {
  cache = [...next].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  listeners.forEach((l) => l());
}

export const donorStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  snapshot() {
    return cache;
  },
  upsert(input: Omit<Donor, "id" | "createdAt" | "updatedAt"> & { id?: string }) {
    const now = new Date().toISOString();
    const existing = input.id ? cache.find((d) => d.id === input.id) : undefined;
    const donor: Donor = {
      ...input,
      id: existing?.id ?? `donor-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const next = existing ? cache.map((d) => (d.id === donor.id ? donor : d)) : [donor, ...cache];
    commit(next);
    return { ok: persist(cache).ok, donor };
  },
  remove(id: string) {
    commit(cache.filter((d) => d.id !== id));
    persist(cache);
  },
  clear() {
    commit([]);
    persist(cache);
  },
  replace(next: Donor[]) {
    commit(next);
    persist(cache);
  },
};

export function useDonors(): Donor[] {
  return useSyncExternalStore(donorStore.subscribe, donorStore.snapshot, donorStore.snapshot);
}

export function newDonorDraft(currency: Donor["currency"] = "TZS"): Omit<Donor, "id" | "createdAt" | "updatedAt"> {
  return {
    name: "",
    email: "",
    phone: "",
    kind: "individual",
    status: "prospect",
    amount: 0,
    currency,
    designation: "",
    date: new Date().toISOString().slice(0, 10),
    note: "",
  };
}

export function receiptNumber(donor: Donor) {
  const year = (donor.date || donor.createdAt).slice(0, 4);
  const tag = donor.id.replace(/[^a-z0-9]/gi, "").slice(-5).toUpperCase();
  return `ULF-${year}-${tag}`;
}

export const STATUS_LABEL: Record<DonorStatus, string> = {
  prospect: "Prospect",
  pledged: "Pledged",
  received: "Received",
  thanked: "Thanked",
};

export function totals(donors: Donor[]) {
  const base: Record<string, number> = {};
  for (const d of donors) {
    if (d.status === "received" || d.status === "thanked") base[d.currency] = (base[d.currency] ?? 0) + d.amount;
  }
  return base;
}
