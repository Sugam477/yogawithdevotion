"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { StringListEditor } from "@/components/admin/StringListEditor";
import {
  ALTERNATIVE_TEXT_HINT,
  EMPHASIS_HINT,
  MEDIA_SOURCE_HINT,
} from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { HeroContent } from "@/lib/validations/content";

export function HeroContentForm({ initialValue }: { initialValue: HeroContent }) {
  const editor = useContentBlockEditor("home.hero", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <TextField
        label="Small label above the headline"
        name="eyebrow"
        value={value.eyebrow}
        onChange={(event) => updateValue({ eyebrow: event.target.value })}
        errorMessages={getErrors("eyebrow")}
      />
      <TextField
        label="Headline"
        name="headline"
        hint={EMPHASIS_HINT}
        value={value.headline}
        onChange={(event) => updateValue({ headline: event.target.value })}
        errorMessages={getErrors("headline")}
      />
      <TextAreaField
        label="Introduction"
        name="description"
        value={value.description}
        onChange={(event) => updateValue({ description: event.target.value })}
        errorMessages={getErrors("description")}
      />
      <StringListEditor
        label="Short points under the buttons"
        itemName="point"
        path="assurances"
        items={value.assurances}
        onItemsChange={(assurances) => updateValue({ assurances })}
        getErrors={getErrors}
        maximumItems={4}
      />
      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 text-lg font-semibold text-ink">Background video</legend>
        <TextField
          label="Video file"
          name="videoSource"
          hint={`${MEDIA_SOURCE_HINT} A short, silent MP4 loop.`}
          value={value.videoSource}
          onChange={(event) => updateValue({ videoSource: event.target.value })}
          errorMessages={getErrors("videoSource")}
        />
        <TextField
          label="Still image (shown while the video loads)"
          name="posterSource"
          hint={MEDIA_SOURCE_HINT}
          value={value.posterSource}
          onChange={(event) => updateValue({ posterSource: event.target.value })}
          errorMessages={getErrors("posterSource")}
        />
        <TextField
          label="Still image description"
          name="posterAlternativeText"
          hint={ALTERNATIVE_TEXT_HINT}
          value={value.posterAlternativeText}
          onChange={(event) => updateValue({ posterAlternativeText: event.target.value })}
          errorMessages={getErrors("posterAlternativeText")}
        />
      </fieldset>
    </ContentEditorForm>
  );
}
