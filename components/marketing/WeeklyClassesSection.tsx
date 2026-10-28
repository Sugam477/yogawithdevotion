import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { NavigationLink } from "@/lib/content/navigation";
import { WEEKDAYS, formatClassTime, getMinutesSinceMidnight, weekdayLabels } from "@/lib/timetable";
import type { TimetableContent, WeeklyClass } from "@/lib/validations/content";

type WeeklyClassesSectionProps = {
  content: TimetableContent;
  enquiryLink: NavigationLink;
};

/** Each day that has classes, in week order, with its classes by start time. */
function groupClassesByDay(classes: WeeklyClass[]) {
  return WEEKDAYS.map((day) => ({
    day,
    classes: classes
      .filter((weeklyClass) => weeklyClass.days.includes(day))
      .sort((first, second) => getMinutesSinceMidnight(first.startTime) - getMinutesSinceMidnight(second.startTime)),
  })).filter((group) => group.classes.length > 0);
}

/** Hidden entirely until the teacher adds a class. */
export function WeeklyClassesSection({ content, enquiryLink }: WeeklyClassesSectionProps) {
  if (content.classes.length === 0) return null;
  const days = groupClassesByDay(content.classes);

  return (
    <section id="classes" className="scroll-mt-24 py-20 md:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="Weekly classes"
            title={
              <>
                Practise with me <em className="italic">every week</em>
              </>
            }
            description="Regular classes, the same time each week. All times are India time (IST)."
          />
          <ButtonLink href={enquiryLink.href} className="mt-10">
            Ask to join a class <ArrowRight size={18} aria-hidden />
          </ButtonLink>
        </div>

        <ol className="divide-y divide-line border-y border-line">
          {days.map(({ day, classes }) => (
            <li key={day} className="grid gap-3 py-6 sm:grid-cols-[8rem_1fr] sm:gap-6">
              <h3 className="font-display text-2xl text-ink">{weekdayLabels[day].long}</h3>
              <ul className="flex flex-col gap-4">
                {classes.map((weeklyClass) => (
                  <li key={`${weeklyClass.title}-${weeklyClass.startTime}`}>
                    <p className="text-sm font-semibold text-saffron-ink">
                      {formatClassTime(weeklyClass.startTime, weeklyClass.durationMinutes)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="text-lg font-semibold text-ink">{weeklyClass.title}</span>
                      {weeklyClass.level && <Badge>{weeklyClass.level}</Badge>}
                      {weeklyClass.isOnline && <Badge tone="accent">Online</Badge>}
                    </div>
                    {weeklyClass.location && (
                      <p className="mt-1 text-sm text-muted">{weeklyClass.location}</p>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
