"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { EMPHASIS_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { ServicePageBlockKey } from "@/lib/content/service-pages";
import type { ServicePageContent } from "@/lib/validations/content";

type ServicePageFormProps = {
  blockKey: ServicePageBlockKey;
  initialValue: ServicePageContent;
};

/** One editor for every service page: the Google snippet, then the page itself. */
export function ServicePageForm({ blockKey, initialValue }: ServicePageFormProps) {
  const editor = useContentBlockEditor(blockKey, initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <fieldset className="flex flex-col gap-5">
        <legend className="mb-4 text-lg font-semibold text-ink">How it shows on Google</legend>
        <TextField
          label="Page title"
          name="seoTitle"
          hint={`The blue link in search results. Keep it under 60 characters (now ${value.seoTitle.length}).`}
          value={value.seoTitle}
          onChange={(event) => updateValue({ seoTitle: event.target.value })}
          errorMessages={getErrors("seoTitle")}
        />
        <TextAreaField
          label="Search description"
          name="metaDescription"
          rows={3}
          hint={`The grey text under the link. Keep it under 155 characters (now ${value.metaDescription.length}).`}
          value={value.metaDescription}
          onChange={(event) => updateValue({ metaDescription: event.target.value })}
          errorMessages={getErrors("metaDescription")}
        />
      </fieldset>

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
        name="introduction"
        rows={8}
        hint="Leave an empty line between paragraphs. Your experience and how you teach matter most here."
        value={value.introduction}
        onChange={(event) => updateValue({ introduction: event.target.value })}
        errorMessages={getErrors("introduction")}
      />

      <ListEditor
        label="Lists"
        itemName="list"
        items={value.sections}
        onItemsChange={(sections) => updateValue({ sections })}
        createItem={() => ({ heading: "", points: [""] })}
        maximumItems={6}
        errorMessages={getErrors("sections")}
        renderItem={(section, index, updateSection) => {
          const path = `sections.${index}`;
          return (
            <>
              <TextField
                label="Heading"
                name={`${path}.heading`}
                hint="e.g. Who it is for"
                value={section.heading}
                onChange={(event) => updateSection({ ...section, heading: event.target.value })}
                errorMessages={getErrors(`${path}.heading`)}
              />
              <StringListEditor
                label="Points"
                itemName="point"
                path={`${path}.points`}
                items={section.points}
                onItemsChange={(points) => updateSection({ ...section, points })}
                getErrors={getErrors}
                minimumItems={1}
                maximumItems={10}
              />
            </>
          );
        }}
      />

      <TextField
        label="Small note under the lists (optional)"
        name="note"
        value={value.note}
        onChange={(event) => updateValue({ note: event.target.value })}
        errorMessages={getErrors("note")}
      />

      <ListEditor
        label="Questions"
        itemName="question"
        items={value.questions}
        onItemsChange={(questions) => updateValue({ questions })}
        createItem={() => ({ question: "", answer: "" })}
        maximumItems={10}
        errorMessages={getErrors("questions")}
        renderItem={(item, index, updateItem) => {
          const path = `questions.${index}`;
          return (
            <>
              <TextField
                label="Question"
                name={`${path}.question`}
                value={item.question}
                onChange={(event) => updateItem({ ...item, question: event.target.value })}
                errorMessages={getErrors(`${path}.question`)}
              />
              <TextAreaField
                label="Answer"
                name={`${path}.answer`}
                value={item.answer}
                onChange={(event) => updateItem({ ...item, answer: event.target.value })}
                errorMessages={getErrors(`${path}.answer`)}
              />
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
