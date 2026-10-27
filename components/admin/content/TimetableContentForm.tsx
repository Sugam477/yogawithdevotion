"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextField } from "@/components/ui/TextField";
import { joinClassNames } from "@/lib/class-names";
import { WEEKDAYS, weekdayLabels, type Weekday } from "@/lib/timetable";
import type { TimetableContent, WeeklyClass } from "@/lib/validations/content";

function createWeeklyClass(): WeeklyClass {
  return {
    title: "",
    days: [],
    startTime: "07:00",
    durationMinutes: 60,
    level: "",
    isOnline: false,
    location: "",
  };
}

/** Keeps the chosen days in week order, whatever order they were ticked in. */
function toggleDay(days: Weekday[], day: Weekday): Weekday[] {
  const chosenDays = days.includes(day) ? days.filter((chosenDay) => chosenDay !== day) : [...days, day];
  return WEEKDAYS.filter((weekday) => chosenDays.includes(weekday));
}

export function TimetableContentForm({ initialValue }: { initialValue: TimetableContent }) {
  const editor = useContentBlockEditor("home.timetable", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <ListEditor
        label="Classes"
        itemName="class"
        items={value.classes}
        onItemsChange={(classes) => updateValue({ classes })}
        createItem={createWeeklyClass}
        maximumItems={30}
        errorMessages={getErrors("classes")}
        renderItem={(weeklyClass, index, updateWeeklyClass) => {
          const path = `classes.${index}`;
          const dayErrors = getErrors(`${path}.days`);
          return (
            <>
              <TextField
                label="Class name"
                name={`${path}.title`}
                hint="e.g. Hatha Yoga, Mat Pilates, Sound bath."
                value={weeklyClass.title}
                onChange={(event) => updateWeeklyClass({ ...weeklyClass, title: event.target.value })}
                errorMessages={getErrors(`${path}.title`)}
              />

              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-ink">Days</legend>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((day) => {
                    const isChosen = weeklyClass.days.includes(day);
                    return (
                      <label
                        key={day}
                        className={joinClassNames(
                          "flex min-h-11 min-w-14 cursor-pointer items-center justify-center rounded-full border px-3 text-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-saffron",
                          isChosen
                            ? "border-saffron-line bg-saffron-soft text-saffron-ink"
                            : "border-line text-muted hover:text-ink",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={isChosen}
                          onChange={() =>
                            updateWeeklyClass({ ...weeklyClass, days: toggleDay(weeklyClass.days, day) })
                          }
                          className="sr-only"
                        />
                        <span aria-hidden>{weekdayLabels[day].short}</span>
                        <span className="sr-only">{weekdayLabels[day].long}</span>
                      </label>
                    );
                  })}
                </div>
                {Boolean(dayErrors?.length) && (
                  <p className="mt-2 text-sm text-danger">{dayErrors?.join(" ")}</p>
                )}
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  label="Starts at (IST)"
                  name={`${path}.startTime`}
                  type="time"
                  value={weeklyClass.startTime}
                  onChange={(event) => updateWeeklyClass({ ...weeklyClass, startTime: event.target.value })}
                  errorMessages={getErrors(`${path}.startTime`)}
                />
                <TextField
                  label="Length in minutes"
                  name={`${path}.durationMinutes`}
                  inputMode="numeric"
                  value={Number.isNaN(weeklyClass.durationMinutes) ? "" : String(weeklyClass.durationMinutes)}
                  onChange={(event) =>
                    updateWeeklyClass({
                      ...weeklyClass,
                      // Empty becomes NaN, which the schema reports as "enter the length".
                      durationMinutes: event.target.value.trim() === "" ? Number.NaN : Number(event.target.value),
                    })
                  }
                  errorMessages={getErrors(`${path}.durationMinutes`)}
                />
              </div>

              <TextField
                label="Level (optional)"
                name={`${path}.level`}
                hint="e.g. All levels, Beginners."
                value={weeklyClass.level}
                onChange={(event) => updateWeeklyClass({ ...weeklyClass, level: event.target.value })}
                errorMessages={getErrors(`${path}.level`)}
              />

              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={weeklyClass.isOnline}
                  onChange={(event) => updateWeeklyClass({ ...weeklyClass, isOnline: event.target.checked })}
                  className="mt-1 size-5 accent-saffron"
                />
                <span>
                  <span className="block font-semibold text-ink">Online</span>
                  <span className="block text-sm text-muted">Students join from home.</span>
                </span>
              </label>
              <TextField
                label="Venue or platform (optional)"
                name={`${path}.location`}
                hint="e.g. “Zoom”, or the studio name and area."
                value={weeklyClass.location}
                onChange={(event) => updateWeeklyClass({ ...weeklyClass, location: event.target.value })}
                errorMessages={getErrors(`${path}.location`)}
              />
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
