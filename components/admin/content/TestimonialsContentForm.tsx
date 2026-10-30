"use client";

import Image from "next/image";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { MediaField } from "@/components/admin/MediaField";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { TestimonialsContent } from "@/lib/validations/content";
import { getYoutubeThumbnailUrl, getYoutubeVideoId } from "@/lib/youtube";

type Testimonial = TestimonialsContent["items"][number];
type RatingSummary = TestimonialsContent["ratingSummary"];

const ratingOptions = [
  { value: "0", label: "No stars" },
  { value: "5", label: "★★★★★  5 stars" },
  { value: "4", label: "★★★★  4 stars" },
  { value: "3", label: "★★★  3 stars" },
  { value: "2", label: "★★  2 stars" },
  { value: "1", label: "★  1 star" },
];

type TestimonialsContentFormProps = {
  initialValue: TestimonialsContent;
  isUploadEnabled: boolean;
};

export function TestimonialsContentForm({
  initialValue,
  isUploadEnabled,
}: TestimonialsContentFormProps) {
  const editor = useContentBlockEditor("home.testimonials", initialValue);
  const { value, updateValue, getErrors } = editor;

  function updateRatingSummary(change: Partial<RatingSummary>) {
    updateValue({ ratingSummary: { ...value.ratingSummary, ...change } });
  }

  return (
    <ContentEditorForm editor={editor}>
      <p className="max-w-prose text-muted">
        Only real feedback, with the student&rsquo;s permission. Add their words, a screenshot
        of their message, a short video of them, or a mix. The section stays hidden on the
        website until there is at least one.
      </p>
      <fieldset className="grid gap-5 rounded-xl border border-line p-5 sm:grid-cols-2">
        <legend className="px-1 text-lg font-semibold text-ink">Overall rating (optional)</legend>
        <p className="text-sm text-muted sm:col-span-2">
          Your real rating from a review site such as Google, shown beside the heading. Leave it
          empty to hide it.
        </p>
        <TextField
          label="Average rating"
          name="ratingSummary.averageRating"
          inputMode="decimal"
          hint="e.g. 4.9"
          value={value.ratingSummary.averageRating}
          onChange={(event) => updateRatingSummary({ averageRating: event.target.value })}
          errorMessages={getErrors("ratingSummary.averageRating")}
        />
        <TextField
          label="Number of reviews"
          name="ratingSummary.reviewCount"
          inputMode="numeric"
          hint="e.g. 42"
          value={value.ratingSummary.reviewCount}
          onChange={(event) => updateRatingSummary({ reviewCount: event.target.value })}
          errorMessages={getErrors("ratingSummary.reviewCount")}
        />
        <TextField
          label="Where the reviews are"
          name="ratingSummary.sourceName"
          hint="e.g. Google"
          value={value.ratingSummary.sourceName}
          onChange={(event) => updateRatingSummary({ sourceName: event.target.value })}
          errorMessages={getErrors("ratingSummary.sourceName")}
        />
        <TextField
          label="Link to the reviews"
          name="ratingSummary.reviewsUrl"
          type="url"
          hint="So visitors can read them all."
          value={value.ratingSummary.reviewsUrl}
          onChange={(event) => updateRatingSummary({ reviewsUrl: event.target.value })}
          errorMessages={getErrors("ratingSummary.reviewsUrl")}
        />
      </fieldset>
      <ListEditor
        label="Testimonials"
        itemName="testimonial"
        items={value.items}
        onItemsChange={(items) => updateValue({ items })}
        createItem={(): Testimonial => ({
          quote: "",
          studentName: "",
          context: "",
          screenshotSource: "",
          screenshotAlternativeText: "",
          videoUrl: "",
          rating: 0,
        })}
        maximumItems={24}
        errorMessages={getErrors("items")}
        renderItem={(testimonial, index, updateTestimonial) => {
          const path = `items.${index}`;
          const videoId = getYoutubeVideoId(testimonial.videoUrl);
          return (
            <>
              <SelectField
                label="Stars"
                name={`${path}.rating`}
                options={ratingOptions}
                hint="Only the stars they actually gave."
                value={String(testimonial.rating)}
                onChange={(event) => updateTestimonial({ ...testimonial, rating: Number(event.target.value) })}
                errorMessages={getErrors(`${path}.rating`)}
                className="max-w-64"
              />
              <TextField
                label="Video of them (optional)"
                name={`${path}.videoUrl`}
                type="url"
                hint="A YouTube or YouTube Shorts link of the student talking. It plays on your page."
                value={testimonial.videoUrl}
                onChange={(event) => updateTestimonial({ ...testimonial, videoUrl: event.target.value })}
                errorMessages={getErrors(`${path}.videoUrl`)}
              />
              {videoId && (
                <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-lg bg-sand">
                  <Image src={getYoutubeThumbnailUrl(videoId)} alt="" fill sizes="320px" className="object-cover" />
                </div>
              )}
              <MediaField
                label="Screenshot of their message (optional)"
                name={`${path}.screenshotSource`}
                kind="image"
                hint="Before uploading, hide their phone number and profile photo. JPG, PNG or WebP, under 10 MB."
                value={testimonial.screenshotSource}
                onChange={(screenshotSource) =>
                  updateTestimonial({ ...testimonial, screenshotSource })
                }
                isUploadEnabled={isUploadEnabled}
                errorMessages={getErrors(`${path}.screenshotSource`)}
              />
              {testimonial.screenshotSource && (
                <TextAreaField
                  label="Screenshot text, for screen readers"
                  name={`${path}.screenshotAlternativeText`}
                  hint="Type out what the message says, so people who can't see the image can read it."
                  rows={2}
                  value={testimonial.screenshotAlternativeText}
                  onChange={(event) =>
                    updateTestimonial({
                      ...testimonial,
                      screenshotAlternativeText: event.target.value,
                    })
                  }
                  errorMessages={getErrors(`${path}.screenshotAlternativeText`)}
                />
              )}
              <TextAreaField
                label="What they said (optional with a screenshot or video)"
                name={`${path}.quote`}
                value={testimonial.quote}
                onChange={(event) =>
                  updateTestimonial({ ...testimonial, quote: event.target.value })
                }
                errorMessages={getErrors(`${path}.quote`)}
              />
              <TextField
                label="Name"
                name={`${path}.studentName`}
                hint="A first name is enough."
                value={testimonial.studentName}
                onChange={(event) =>
                  updateTestimonial({ ...testimonial, studentName: event.target.value })
                }
                errorMessages={getErrors(`${path}.studentName`)}
              />
              <TextField
                label="Detail (optional)"
                name={`${path}.context`}
                hint="e.g. “Mat Pilates student, Pune”."
                value={testimonial.context}
                onChange={(event) =>
                  updateTestimonial({ ...testimonial, context: event.target.value })
                }
                errorMessages={getErrors(`${path}.context`)}
              />
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
