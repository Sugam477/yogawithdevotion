"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { FaqContent } from "@/lib/validations/content";

export function FaqContentForm({ initialValue }: { initialValue: FaqContent }) {
  const editor = useContentBlockEditor("home.faq", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <ListEditor
        label="Questions"
        itemName="question"
        items={value.items}
        onItemsChange={(items) => updateValue({ items })}
        createItem={() => ({ question: "", answer: "" })}
        maximumItems={20}
        errorMessages={getErrors("items")}
        renderItem={(item, index, updateItem) => {
          const path = `items.${index}`;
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
