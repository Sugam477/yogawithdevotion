"use client";

import { useActionState, useRef, useState } from "react";
import { FormStatusMessage } from "@/components/admin/FormStatusMessage";
import { MediaField } from "@/components/admin/MediaField";
import { ALTERNATIVE_TEXT_HINT } from "@/components/admin/content/field-hints";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { AdminFormState } from "@/lib/admin-forms";
import { saveBlogPostAction } from "@/lib/blog-post-actions";
import { createSlugFromTitle } from "@/lib/slug";
import { useUnsavedChanges } from "@/lib/use-unsaved-changes";

export type BlogPostFormValues = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImageUrl: string;
  coverImageFraming: string;
  coverImageAlternativeText: string;
};

type BlogPostFormProps = {
  /** Null when writing a new article. */
  blogPostId: string | null;
  initialValues: BlogPostFormValues;
  isMediaUploadEnabled: boolean;
};

const initialFormState: AdminFormState = {};

const BODY_HINT =
  "Leave a blank line between paragraphs. Start a line with ## for a heading, or - for a list. **Bold** and [link text](/courses) work too.";

export function BlogPostForm({ blogPostId, initialValues, isMediaUploadEnabled }: BlogPostFormProps) {
  const [formState, submitAction, isPending] = useActionState(
    saveBlogPostAction.bind(null, blogPostId),
    initialFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  // Save stays disabled until something changes, and again right after a save.
  const hasUnsavedChanges = useUnsavedChanges(formRef, formState.status === "saved" ? formState : null);
  const [coverImageUrl, setCoverImageUrl] = useState(initialValues.coverImageUrl);
  const [coverImageFraming, setCoverImageFraming] = useState(initialValues.coverImageFraming);
  const slugInputRef = useRef<HTMLInputElement>(null);
  const isNewBlogPost = blogPostId === null;

  function getValue(fieldName: keyof BlogPostFormValues) {
    return formState.submittedValues?.[fieldName] ?? initialValues[fieldName];
  }

  function getErrors(fieldName: keyof BlogPostFormValues) {
    return formState.fieldErrors?.[fieldName];
  }

  // A new article gets its web address name from the title, unless one was typed.
  function handleTitleBlur(title: string) {
    if (isNewBlogPost && slugInputRef.current && slugInputRef.current.value === "") {
      slugInputRef.current.value = createSlugFromTitle(title);
    }
  }

  return (
    <form ref={formRef} action={submitAction} noValidate className="flex flex-col gap-6">
      <TextField
        label="Title"
        name="title"
        hint="Say what the reader will learn, in the words they'd search for, e.g. “Yoga for lower back pain: 7 gentle poses”."
        defaultValue={getValue("title")}
        onBlur={(event) => handleTitleBlur(event.target.value)}
        errorMessages={getErrors("title")}
      />
      <TextField
        ref={slugInputRef}
        label="Web address name"
        name="slug"
        hint="Becomes the link: /blog/yoga-for-back-pain. Changing it later breaks shared links."
        defaultValue={getValue("slug")}
        errorMessages={getErrors("slug")}
      />
      <TextAreaField
        label="Summary"
        name="excerpt"
        rows={3}
        hint="One or two sentences. Shown under the title, on the blog page and in Google results."
        defaultValue={getValue("excerpt")}
        errorMessages={getErrors("excerpt")}
      />
      <TextAreaField
        label="Article"
        name="body"
        rows={20}
        hint={BODY_HINT}
        defaultValue={getValue("body")}
        errorMessages={getErrors("body")}
      />

      <MediaField
        label="Cover photo (optional)"
        name="coverImageUrlPicker"
        kind="image"
        hint="A wide photo, 16:9 works best. JPG, PNG or WebP, under 10 MB."
        value={coverImageUrl}
        onChange={setCoverImageUrl}
        framing={{
          value: coverImageFraming,
          onChange: setCoverImageFraming,
          previews: [{ label: "Card and article", aspectClassName: "aspect-video" }],
        }}
        isUploadEnabled={isMediaUploadEnabled}
        errorMessages={getErrors("coverImageUrl")}
      />
      <input type="hidden" name="coverImageUrl" value={coverImageUrl} />
      <input type="hidden" name="coverImageFraming" value={coverImageFraming} />
      <TextField
        label="Photo description"
        name="coverImageAlternativeText"
        hint={ALTERNATIVE_TEXT_HINT}
        defaultValue={getValue("coverImageAlternativeText")}
        errorMessages={getErrors("coverImageAlternativeText")}
      />

      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <FormStatusMessage
          isSaved={formState.status === "saved" && !hasUnsavedChanges}
          errorMessage={formState.errorMessage}
          savedMessage="Article saved."
        />
        <Button type="submit" isLoading={isPending} disabled={!hasUnsavedChanges}>
          {isPending ? "Saving…" : isNewBlogPost ? "Create article" : "Save article"}
        </Button>
      </div>
    </form>
  );
}
