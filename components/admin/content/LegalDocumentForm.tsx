"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { LegalDocumentBlockKey } from "@/lib/content/legal-documents";
import type { LegalDocumentContent } from "@/lib/validations/content";

type LegalDocumentFormProps = {
  blockKey: LegalDocumentBlockKey;
  initialValue: LegalDocumentContent;
};

/** One editor for all three legal pages: a date, then headed sections. */
export function LegalDocumentForm({ blockKey, initialValue }: LegalDocumentFormProps) {
  const editor = useContentBlockEditor(blockKey, initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <p className="max-w-prose rounded-lg border border-saffron-line bg-saffron-soft px-4 py-3 text-sm text-saffron-ink">
        This is a starter draft, not legal advice. Replace every [bracket] and read it through before
        the website goes live.
      </p>
      <TextField
        label="Last updated"
        name="lastUpdated"
        hint="e.g. 27 October 2026. Change it whenever you edit this page."
        value={value.lastUpdated}
        onChange={(event) => updateValue({ lastUpdated: event.target.value })}
        errorMessages={getErrors("lastUpdated")}
        className="max-w-64"
      />
      <ListEditor
        label="Sections"
        itemName="section"
        items={value.sections}
        onItemsChange={(sections) => updateValue({ sections })}
        createItem={() => ({ heading: "", body: "" })}
        minimumItems={1}
        maximumItems={30}
        errorMessages={getErrors("sections")}
        renderItem={(section, index, updateSection) => {
          const path = `sections.${index}`;
          return (
            <>
              <TextField
                label="Heading"
                name={`${path}.heading`}
                value={section.heading}
                onChange={(event) => updateSection({ ...section, heading: event.target.value })}
                errorMessages={getErrors(`${path}.heading`)}
              />
              <TextAreaField
                label="Text"
                name={`${path}.body`}
                rows={6}
                hint="Leave an empty line between paragraphs."
                value={section.body}
                onChange={(event) => updateSection({ ...section, body: event.target.value })}
                errorMessages={getErrors(`${path}.body`)}
              />
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
