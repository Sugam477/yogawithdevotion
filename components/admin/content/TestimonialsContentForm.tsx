"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { TestimonialsContent } from "@/lib/validations/content";

export function TestimonialsContentForm({
  initialValue,
}: {
  initialValue: TestimonialsContent;
}) {
  const editor = useContentBlockEditor("home.testimonials", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <p className="max-w-prose text-muted">
        Only real feedback, with the student&rsquo;s permission. The section stays hidden on
        the website until there is at least one.
      </p>
      <ListEditor
        label="Testimonials"
        itemName="testimonial"
        items={value.items}
        onItemsChange={(items) => updateValue({ items })}
        createItem={() => ({ quote: "", studentName: "", context: "" })}
        maximumItems={24}
        errorMessages={getErrors("items")}
        renderItem={(testimonial, index, updateTestimonial) => {
          const path = `items.${index}`;
          return (
            <>
              <TextAreaField
                label="What they said"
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
