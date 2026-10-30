"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { MediaField } from "@/components/admin/MediaField";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { ALTERNATIVE_TEXT_HINT, EMPHASIS_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { HeroContent } from "@/lib/validations/content";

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
          hint="A short, silent, horizontal MP4 loop of 10–20 seconds, under 60 MB."
          verticalVideoNotice="This is a vertical (phone) video. It looks great on phones, but on computers only the middle part shows. For the best result, record the clip horizontally with space on one side for the text."
          value={value.videoSource}
          onChange={(videoSource) => updateValue({ videoSource })}
          isUploadEnabled={isUploadEnabled}
          errorMessages={getErrors("videoSource")}
        />
        <MediaField
          label="Phone video (optional)"
          name="mobileVideoSource"
          kind="video"
          hint="A smaller copy of the same loop for phones — 720p or less, under 5 MB — so it starts quickly on mobile data. Vertical works well here. Without it, phones play the main video."
          value={value.mobileVideoSource}
          onChange={(mobileVideoSource) => updateValue({ mobileVideoSource })}
          isUploadEnabled={isUploadEnabled}
          errorMessages={getErrors("mobileVideoSource")}
        />
        <MediaField
          label="Still image (shown while the video loads)"
          name="posterSource"
          kind="image"
          hint="A frame from the video works well. Tap the photo below to choose what stays in view on phones — the video follows the same point. JPG, PNG or WebP, under 10 MB."
          value={value.posterSource}
          onChange={(posterSource) => updateValue({ posterSource })}
          framing={{
            value: value.backgroundFraming,
            onChange: (backgroundFraming) => updateValue({ backgroundFraming }),
            // The video uses the same focus point, so this decides what phones see of both.
            previews: [
              { label: "Phone", aspectClassName: "aspect-[1/2] max-w-36" },
              { label: "Laptop", aspectClassName: "aspect-video" },
            ],
            canShowWhole: false,
          }}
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
