"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { StringListEditor } from "@/components/admin/StringListEditor";
import {
  ALTERNATIVE_TEXT_HINT,
  EMPHASIS_HINT,
  MEDIA_SOURCE_HINT,
} from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextField } from "@/components/ui/TextField";
import type { AboutContent } from "@/lib/validations/content";

export function AboutContentForm({ initialValue }: { initialValue: AboutContent }) {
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
        <TextField
          label="Photo file"
          name="photoSource"
          hint={MEDIA_SOURCE_HINT}
          value={value.photoSource}
          onChange={(event) => updateValue({ photoSource: event.target.value })}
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
