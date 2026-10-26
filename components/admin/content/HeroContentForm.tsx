"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { MediaField } from "@/components/admin/MediaField";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { ALTERNATIVE_TEXT_HINT, EMPHASIS_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import { HERO_VIDEO_ORIENTATIONS, type HeroVideoOrientation } from "@/lib/content/hero-video";
import type { HeroContent } from "@/lib/validations/content";

const videoOrientationLabels: Record<HeroVideoOrientation, string> = {
  landscape: "Horizontal (wide) — fills the whole screen",
  portrait: "Vertical (phone) — framed beside the text on computers",
};

const videoOrientationOptions = HERO_VIDEO_ORIENTATIONS.map((orientation) => ({
  value: orientation,
  label: videoOrientationLabels[orientation],
}));

type HeroContentFormProps = {
  initialValue: HeroContent;
  isUploadEnabled: boolean;
};

export function HeroContentForm({ initialValue, isUploadEnabled }: HeroContentFormProps) {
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
        <MediaField
          label="Video"
          name="videoSource"
          kind="video"
          hint="A short, silent MP4 loop of 10–20 seconds, under 60 MB."
          value={value.videoSource}
          onChange={(videoSource) => updateValue({ videoSource })}
          isUploadEnabled={isUploadEnabled}
          errorMessages={getErrors("videoSource")}
        />
        <SelectField
          label="Video shape"
          name="videoOrientation"
          options={videoOrientationOptions}
          hint="On phones the video always fills the screen."
          value={value.videoOrientation}
          onChange={(event) =>
            updateValue({ videoOrientation: event.target.value as HeroVideoOrientation })
          }
          errorMessages={getErrors("videoOrientation")}
        />
        <MediaField
          label="Still image (shown while the video loads)"
          name="posterSource"
          kind="image"
          hint="A frame from the video works well. JPG, PNG or WebP, under 10 MB."
          value={value.posterSource}
          onChange={(posterSource) => updateValue({ posterSource })}
          isUploadEnabled={isUploadEnabled}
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
