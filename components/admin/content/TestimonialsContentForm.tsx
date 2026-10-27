"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { MediaField } from "@/components/admin/MediaField";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { TestimonialsContent } from "@/lib/validations/content";

type Testimonial = TestimonialsContent["items"][number];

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

  return (
    <ContentEditorForm editor={editor}>
      <p className="max-w-prose text-muted">
        Only real feedback, with the student&rsquo;s permission. Add their words, a screenshot
        of their message, or both. The section stays hidden on the website until there is at
        least one.
      </p>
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
        })}
        maximumItems={24}
        errorMessages={getErrors("items")}
        renderItem={(testimonial, index, updateTestimonial) => {
          const path = `items.${index}`;
          return (
            <>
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
                label="What they said (optional with a screenshot)"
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
