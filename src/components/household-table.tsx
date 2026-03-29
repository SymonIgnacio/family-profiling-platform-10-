"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";

import { StatusPill } from "@/components/status-pill";
import type { Household360 } from "@/lib/domain";

type HouseholdTableProps = {
  households: Household360[];
};

export function HouseholdTable({ households }: HouseholdTableProps) {
  const [search, setSearch] = useState("");
  const [band, setBand] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [reviewState, setReviewState] = useState("ALL");
  const deferredSearch = useDeferredValue(search);

  const filtered = households.filter((item) => {
    const query = deferredSearch.toLowerCase();
    const matchesSearch =
      !query ||
      item.household.id.toLowerCase().includes(query) ||
      item.household.profile.basicHousehold.headOfHousehold.toLowerCase().includes(query) ||
      item.household.profile.basicHousehold.address.toLowerCase().includes(query);
    const matchesBand = band === "ALL" || item.risk.band === band;
    const matchesStatus = status === "ALL" || item.household.profile.status === status;
    const matchesReview =
      reviewState === "ALL" || item.household.profile.review?.state === reviewState;

    return matchesSearch && matchesBand && matchesStatus && matchesReview;
  });

  return (
    <div className="space-y-4">
      <div className="surface-panel rounded-[18px] p-3.5">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search household ID, head of household, or address"
              className="w-full rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white/80 py-2.5 pl-11 pr-4 text-sm outline-none transition focus:border-[rgba(29,123,114,0.4)]"
            />
          </label>

          <select
            value={band}
            onChange={(event) => setBand(event.target.value)}
            className="rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white/80 px-4 py-2.5 text-sm outline-none"
          >
            <option value="ALL">All bands</option>
            <option value="HIGH">High risk</option>
            <option value="ELEVATED">Elevated</option>
            <option value="STABLE">Stable</option>
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white/80 px-4 py-2.5 text-sm outline-none"
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under review</option>
          </select>

          <select
            value={reviewState}
            onChange={(event) => setReviewState(event.target.value)}
            className="rounded-2xl border border-[rgba(31,31,29,0.08)] bg-white/80 px-4 py-2.5 text-sm outline-none"
          >
            <option value="ALL">All review states</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="RETURNED">Returned</option>
          </select>
        </div>
      </div>

      <div className="surface-panel overflow-hidden rounded-[20px]">
        <div className="table-grid border-b border-[rgba(31,31,29,0.08)] px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
          <div>Household</div>
          <div>Band</div>
          <div>Status</div>
          <div>People</div>
          <div>Complete</div>
          <div>Open work</div>
        </div>

        <div className="divide-y divide-[rgba(31,31,29,0.06)]">
          {filtered.map((item) => (
            <Link
              key={item.household.id}
              href={`/households/${item.household.id}`}
              className="table-grid px-4 py-3.5 transition hover:bg-white/65"
            >
              <div>
                <p className="font-display text-base font-semibold text-[var(--foreground)] md:text-lg">
                  {item.household.profile.basicHousehold.headOfHousehold}
                </p>
                <p className="mt-1 text-sm leading-5 text-[var(--muted)]">
                  {item.household.id} · {item.household.barangay} ·{" "}
                  {item.household.profile.basicHousehold.address}
                </p>
              </div>
              <div className="pt-1">
                <StatusPill label={item.risk.band} tone={item.risk.band} />
              </div>
              <div className="pt-1">
                <StatusPill
                  label={item.household.profile.status.replace("_", " ")}
                  tone={item.household.profile.status}
                />
                {item.household.profile.review ? (
                  <div className="mt-2">
                    <StatusPill
                      label={item.household.profile.review.state}
                      tone={item.household.profile.review.state}
                    />
                  </div>
                ) : null}
              </div>
              <div className="pt-1 text-sm text-[var(--foreground)]">{item.peopleCount}</div>
              <div className="pt-1 text-sm text-[var(--foreground)]">
                {item.dataCompleteness}%
              </div>
              <div className="pt-1 text-sm text-[var(--muted)]">
                {item.openReferrals} referrals · {item.pendingFollowUps} follow-ups
              </div>
            </Link>
          ))}

          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-sm text-[var(--muted)]">
              No households matched the current filters.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
