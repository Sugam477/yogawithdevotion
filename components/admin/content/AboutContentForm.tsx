"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { MediaField } from "@/components/admin/MediaField";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { ALTERNATIVE_TEXT_HINT, EMPHASIS_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextField } from "@/components/ui/TextField";
import type { AboutContent } from "@/lib/validations/content";

type AboutContentFormProps = {
  initialValue: AboutContent;
  isUploadEnabled: boolean;
};

export function AboutContentForm({ initialValue, isUploadEnabled }: AboutContentFormProps) {
  const editor = useContentBlockEditor("home.about", initialValue);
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
      <StringListEditor
        label="About you"
        itemName="paragraph"
        path="biography"
        items={value.biography}
        onItemsChange={(biography) => updateValue({ biography })}
        getErrors={getErrors}
        isMultiline
        minimumItems={1}
        maximumItems={6}
      />
      <StringListEditor
        label="What you teach"
        itemName="discipline"
        path="disciplines"
        items={value.disciplines}
        onItemsChange={(disciplines) => updateValue({ disciplines })}
        getErrors={getErrors}
        maximumItems={10}
      />
      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 text-lg font-semibold text-ink">Portrait</legend>
        <MediaField
          label="Photo"
          name="photoSource"
          kind="image"
          hint="A vertical photo works best. JPG, PNG or WebP, under 10 MB."
          value={value.photoSource}
          onChange={(photoSource) => updateValue({ photoSource })}
          framing={{
            value: value.photoFraming,
            onChange: (photoFraming) => updateValue({ photoFraming }),
            previews: [{ label: "About section", aspectClassName: "aspect-[4/5]" }],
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
