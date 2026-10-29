"use client";

import Image from "next/image";
import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { FreePracticeContent, FreePracticeVideo } from "@/lib/validations/content";
import { getYoutubeThumbnailUrl, getYoutubeVideoId } from "@/lib/youtube";

type FreePracticeContentFormProps = {
  initialValue: FreePracticeContent;
};

export function FreePracticeContentForm({ initialValue }: FreePracticeContentFormProps) {
  const editor = useContentBlockEditor("home.free-practice", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <TextField
        label="Headline"
        name="headline"
        hint="Wrap a word in *stars* to set it in italics."
        value={value.headline}
        onChange={(event) => updateValue({ headline: event.target.value })}
        errorMessages={getErrors("headline")}
      />
      <TextAreaField
        label="Introduction (optional)"
        name="description"
        rows={2}
        value={value.description}
        onChange={(event) => updateValue({ description: event.target.value })}
        errorMessages={getErrors("description")}
      />
      <ListEditor
        label="Videos"
        itemName="video"
        items={value.videos}
        onItemsChange={(videos) => updateValue({ videos })}
        createItem={(): FreePracticeVideo => ({ youtubeUrl: "", title: "", description: "" })}
        maximumItems={12}
        errorMessages={getErrors("videos")}
        renderItem={(video, index, updateVideo) => {
          const path = `videos.${index}`;
          const videoId = getYoutubeVideoId(video.youtubeUrl);
          return (
            <>
              <TextField
                label="YouTube link"
                name={`${path}.youtubeUrl`}
                type="url"
                hint="Open the video on YouTube, press Share, and paste the link here."
                value={video.youtubeUrl}
                onChange={(event) => updateVideo({ ...video, youtubeUrl: event.target.value })}
                errorMessages={getErrors(`${path}.youtubeUrl`)}
              />
              {videoId && (
                <div className="relative aspect-video w-full max-w-xs overflow-hidden rounded-lg bg-sand">
                  <Image src={getYoutubeThumbnailUrl(videoId)} alt="" fill sizes="320px" className="object-cover" />
                </div>
              )}
              <TextField
                label="Title"
                name={`${path}.title`}
                hint="e.g. “10 minute morning stretch for all levels”."
                value={video.title}
                onChange={(event) => updateVideo({ ...video, title: event.target.value })}
                errorMessages={getErrors(`${path}.title`)}
              />
              <TextAreaField
                label="Short description (optional)"
                name={`${path}.description`}
                hint="One or two sentences: who it's for and what it helps with."
                rows={2}
                value={video.description}
                onChange={(event) => updateVideo({ ...video, description: event.target.value })}
                errorMessages={getErrors(`${path}.description`)}
              />
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
