import { ArrowRight, CalendarCheck, ChevronRight, HeartHandshake, IndianRupee, UserPlus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { adminPageGroups, salesPage, sessionsPage, studentsPage } from "@/components/admin/admin-pages";
import { AdminPageHeading } from "@/components/admin/AdminPageHeading";
import { StudentContactLinks } from "@/components/admin/StudentContactLinks";
import { Card } from "@/components/ui/Card";
import type { Currency } from "@/generated/prisma/enums";
import { formatDate, formatDateTime, getStartOfCurrentMonth } from "@/lib/dates";
import { requireAdminOrRedirect } from "@/lib/entitlements";
import { formatInr, formatUsd } from "@/lib/money";
import { getRecentCompletedSales, getSalesTotals } from "@/lib/queries/purchases";
import { getUpcomingSessionBookings } from "@/lib/queries/session-bookings";
import { countStudentsJoinedSince, countStudentsWithoutPurchase, getNewestStudents } from "@/lib/queries/users";

const RECENT_ITEMS_LIMIT = 5;
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

function formatAmount(amountInSmallestUnit: number, currency: Currency): string {
  return currency === "INR" ? formatInr(amountInSmallestUnit) : formatUsd(amountInSmallestUnit);
}

type StatTileProps = {
  label: string;
  value: string;
  hint: string;
  href: string;
  icon: LucideIcon;
};

/** One number she can read at a glance, linking to the page behind it. */
function StatTile({ label, value, hint, href, icon: Icon }: StatTileProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-saffron-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron"
    >
      <span className="flex items-center justify-between gap-2 text-sm text-muted">
        {label}
        <span className="grid size-8 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
          <Icon size={16} aria-hidden />
        </span>
      </span>
      <span className="mt-3 font-display text-3xl leading-none text-ink md:text-4xl">{value}</span>
      <span className="mt-2 text-sm text-faint">{hint}</span>
    </Link>
  );
}

type ActivityCardProps = {
  title: string;
  seeAllHref: string;
  seeAllLabel: string;
  emptyMessage: string;
  children: ReactNode[];
};

/** A short list of what happened lately, with a link to the full page. */
function ActivityCard({ title, seeAllHref, seeAllLabel, emptyMessage, children }: ActivityCardProps) {
  return (
    <Card className="flex flex-col p-0">
      <h2 className="px-5 pt-5 text-lg font-semibold text-ink">{title}</h2>
      {children.length === 0 ? (
        <p className="flex-1 px-5 py-8 text-sm text-muted">{emptyMessage}</p>
      ) : (
        <ul className="mt-3 flex-1 divide-y divide-line">{children}</ul>
      )}
      <Link
        href={seeAllHref}
        className="flex min-h-12 items-center gap-2 border-t border-line px-5 text-sm font-semibold text-saffron-ink hover:underline"
      >
        {seeAllLabel} <ArrowRight size={16} aria-hidden />
      </Link>
    </Card>
  );
}

export default async function AdminHomePage() {
  // Checked here as well as in the layout: a layout does not re-run on every
  // navigation, so a page never relies on it alone.
  const admin = await requireAdminOrRedirect();
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * DAY_IN_MILLISECONDS);

  const [monthTotals, signUpsThisWeek, studentsWithoutPurchaseCount, newestStudents, recentSales, upcomingSessions] =
    await Promise.all([
      getSalesTotals(getStartOfCurrentMonth(now)),
      countStudentsJoinedSince(oneWeekAgo),
      countStudentsWithoutPurchase(),
      getNewestStudents(RECENT_ITEMS_LIMIT),
      getRecentCompletedSales(RECENT_ITEMS_LIMIT),
      getUpcomingSessionBookings(RECENT_ITEMS_LIMIT, now),
    ]);

  const monthSaleCount = monthTotals.reduce((count, total) => count + total.saleCount, 0);
  const monthSalesLabel =
    monthTotals.length === 0
      ? formatInr(0)
      : monthTotals.map((total) => formatAmount(total.amountInSmallestUnit, total.currency)).join(" · ");
  const nextSession = upcomingSessions.sessionBookings[0];

  return (
    <>
      <AdminPageHeading
        title={admin.name ? `Hello, ${admin.name.split(" ")[0]}` : "Hello"}
        description="What's happening at a glance, and everything you can manage below."
        viewOnSiteHref="/"
      />

      <section aria-label="At a glance" className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <StatTile
          label="Sales this month"
          value={monthSalesLabel}
          hint={monthSaleCount === 1 ? "1 sale" : `${monthSaleCount} sales`}
          href={salesPage.href}
          icon={IndianRupee}
        />
        <StatTile
          label="New sign-ups"
          value={String(signUpsThisWeek)}
          hint="In the last 7 days"
          href={studentsPage.href}
          icon={UserPlus}
        />
        <StatTile
          label="Upcoming sessions"
          value={String(upcomingSessions.upcomingSessionBookingCount)}
          hint={nextSession?.startsAt ? `Next: ${formatDate(nextSession.startsAt)}` : "None booked yet"}
          href={sessionsPage.href}
          icon={CalendarCheck}
        />
        <StatTile
          label="Not bought yet"
          value={String(studentsWithoutPurchaseCount)}
          hint="Signed up — worth a hello"
          href={`${studentsPage.href}?filter=not-bought`}
          icon={HeartHandshake}
        />
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <ActivityCard
          title="New sign-ups"
          seeAllHref={studentsPage.href}
          seeAllLabel="All students"
          emptyMessage="No one has signed up yet. New accounts appear here."
        >
          {newestStudents.map((student) => (
            <li key={student.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <Link
                  href={`${studentsPage.href}/${student.id}`}
                  className="block truncate font-semibold text-ink hover:text-saffron-ink"
                >
                  {student.name || student.email}
                </Link>
                <p className="text-sm text-faint">Joined {formatDate(student.createdAt)}</p>
              </div>
              <StudentContactLinks name={student.name} email={student.email} whatsapp={student.whatsapp} isCompact />
            </li>
          ))}
        </ActivityCard>

        <ActivityCard
          title="Recent sales"
          seeAllHref={salesPage.href}
          seeAllLabel="All sales"
          emptyMessage="No sales yet. They appear here the moment a payment is confirmed."
        >
          {recentSales.map((sale) => (
            <li key={sale.id} className="flex items-center justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">
                  {sale.course?.title ?? sale.pdfProgram?.title ?? sale.sessionType?.title ?? "Purchase"}
                </p>
                <p className="truncate text-sm text-faint">
                  {sale.user.name || sale.user.email} · {formatDate(sale.createdAt)}
                </p>
              </div>
              <span className="shrink-0 font-semibold text-ink">
                {formatAmount(sale.amountInSmallestUnit, sale.currency)}
              </span>
            </li>
          ))}
        </ActivityCard>

        {upcomingSessions.upcomingSessionBookingCount > 0 && (
          <ActivityCard
            title="Upcoming sessions"
            seeAllHref={sessionsPage.href}
            seeAllLabel="All sessions"
            emptyMessage=""
          >
            {upcomingSessions.sessionBookings.map((sessionBooking) => (
              <li key={sessionBooking.id} className="px-5 py-3">
                <p className="font-semibold text-ink">
                  {sessionBooking.sessionType.title} · {sessionBooking.user.name || sessionBooking.user.email}
                </p>
                {sessionBooking.startsAt && (
                  <p className="text-sm text-faint">{formatDateTime(sessionBooking.startsAt)}</p>
                )}
              </li>
            ))}
          </ActivityCard>
        )}
      </div>

      <section aria-labelledby="manage-heading" className="mt-14">
        <h2 id="manage-heading" className="font-display text-3xl text-ink">
          Manage
        </h2>
        <p className="mt-2 text-muted">Everything you can change, grouped by what you&rsquo;re doing.</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {adminPageGroups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <Card key={group.title} className="p-0">
                <div className="flex items-start gap-4 p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-saffron-soft text-saffron-ink">
                    <GroupIcon size={20} aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink">{group.title}</h3>
                    <p className="mt-1 text-sm text-muted">{group.summary}</p>
                  </div>
                </div>
                <ul className="border-t border-line">
                  {group.pages.map((page) => {
                    const PageIcon = page.icon;
                    return (
                      <li key={page.href} className="border-b border-line last:border-b-0">
                        <Link
                          href={page.href}
                          className="group flex min-h-12 items-center gap-3 px-5 py-2 text-ink transition-colors hover:bg-sand"
                        >
                          <PageIcon size={18} aria-hidden className="shrink-0 text-muted" />
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium">{page.label}</span>
                            <span className="block truncate text-xs text-faint">{page.description}</span>
                          </span>
                          <ChevronRight
                            size={18}
                            aria-hidden
                            className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                {group.subsection && (
                  <div className="border-t border-line p-5">
                    <p className="text-sm font-semibold text-ink">{group.subsection.title}</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {group.subsection.pages.map((page) => (
                        <li key={page.href}>
                          <Link
                            href={page.href}
                            title={page.description}
                            className="inline-flex min-h-9 items-center rounded-full border border-line px-3 text-sm text-muted transition-colors hover:border-saffron-line hover:bg-saffron-soft hover:text-saffron-ink"
                          >
                            {page.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </>
  );
}
