"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { EMPHASIS_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { WorkshopsContent } from "@/lib/validations/content";

export function WorkshopsContentForm({ initialValue }: { initialValue: WorkshopsContent }) {
  const editor = useContentBlockEditor("home.workshops", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <TextField
        label="Headline"
        name="headline"
        hint={EMPHASIS_HINT}
        value={value.headline}
        onChange={(event) => updateValue({ headline: event.target.value })}
        errorMessages={getErrors("headline")}
      />
      <TextAreaField
        label="Description"
        name="description"
        value={value.description}
        onChange={(event) => updateValue({ description: event.target.value })}
        errorMessages={getErrors("description")}
      />
      <StringListEditor
        label="Who it's for"
        itemName="format"
        path="formats"
        items={value.formats}
        onItemsChange={(formats) => updateValue({ formats })}
        getErrors={getErrors}
        maximumItems={8}
      />
    </ContentEditorForm>
  );
}
