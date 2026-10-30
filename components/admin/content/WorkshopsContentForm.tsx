"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { MediaField } from "@/components/admin/MediaField";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { ALTERNATIVE_TEXT_HINT, EMPHASIS_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { WorkshopsContent } from "@/lib/validations/content";

type WorkshopsContentFormProps = {
  initialValue: WorkshopsContent;
  isUploadEnabled: boolean;
};

export function WorkshopsContentForm({ initialValue, isUploadEnabled }: WorkshopsContentFormProps) {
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
      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 text-lg font-semibold text-ink">Background photo (optional)</legend>
        <MediaField
          label="Photo"
          name="photoSource"
          kind="image"
          hint="A wide photo from a workshop or retreat: a group practising, the venue, the view. The text sits on its darker side."
          value={value.photoSource}
          onChange={(photoSource) => updateValue({ photoSource })}
          framing={{
            value: value.photoFraming,
            onChange: (photoFraming) => updateValue({ photoFraming }),
            previews: [
              { label: "Phone", aspectClassName: "aspect-[4/3]" },
              { label: "Laptop", aspectClassName: "aspect-[16/7]" },
            ],
            canShowWhole: false,
          }}
          isUploadEnabled={isUploadEnabled}
          errorMessages={getErrors("photoSource")}
        />
        <TextField
          label="Photo description"
          name="photoAlternativeText"
          hint={ALTERNATIVE_TEXT_HINT}
          value={value.photoAlternativeText}
          onChange={(event) => updateValue({ photoAlternativeText: event.target.value })}
          errorMessages={getErrors("photoAlternativeText")}
        />
      </fieldset>
    </ContentEditorForm>
  );
}
