"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { EMPHASIS_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { ApproachContent } from "@/lib/validations/content";

export function ApproachContentForm({ initialValue }: { initialValue: ApproachContent }) {
  const editor = useContentBlockEditor("home.approach", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <TextAreaField
        label="Quote"
        name="quote"
        hint={EMPHASIS_HINT}
        rows={2}
        value={value.quote}
        onChange={(event) => updateValue({ quote: event.target.value })}
        errorMessages={getErrors("quote")}
      />
      <ListEditor
        label="Principles"
        itemName="principle"
        items={value.principles}
        onItemsChange={(principles) => updateValue({ principles })}
        createItem={() => ({ title: "", description: "" })}
        maximumItems={6}
        errorMessages={getErrors("principles")}
        renderItem={(principle, index, updatePrinciple) => {
          const path = `principles.${index}`;
          return (
            <>
              <TextField
                label="Title"
                name={`${path}.title`}
                value={principle.title}
                onChange={(event) => updatePrinciple({ ...principle, title: event.target.value })}
                errorMessages={getErrors(`${path}.title`)}
              />
              <TextAreaField
                label="Description"
                name={`${path}.description`}
                value={principle.description}
                onChange={(event) =>
                  updatePrinciple({ ...principle, description: event.target.value })
                }
                errorMessages={getErrors(`${path}.description`)}
              />
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
