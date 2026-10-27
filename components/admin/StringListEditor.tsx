"use client";

import { ListEditor } from "@/components/admin/ListEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";

type StringListEditorProps = {
  label: string;
  itemName: string;
  /** Dotted path of the list in the block, used for field ids and error lookup. */
  path: string;
  items: string[];
  onItemsChange: (items: string[]) => void;
  getErrors: (path: string) => string[] | undefined;
  isMultiline?: boolean;
  maximumItems?: number;
  minimumItems?: number;
};

/** A ListEditor for plain text entries: bullet points, paragraphs, tags. */
export function StringListEditor({
  label,
  itemName,
  path,
  items,
  onItemsChange,
  getErrors,
  isMultiline = false,
  maximumItems,
  minimumItems,
}: StringListEditorProps) {
  return (
    <ListEditor
      label={label}
      itemName={itemName}
      items={items}
      onItemsChange={onItemsChange}
      createItem={() => ""}
      maximumItems={maximumItems}
      minimumItems={minimumItems}
      errorMessages={getErrors(path)}
      renderItem={(item, index, updateItem) => {
        const fieldPath = `${path}.${index}`;
        const fieldProps = {
          label: `${itemName[0].toUpperCase()}${itemName.slice(1)} ${index + 1}`,
          name: fieldPath,
          value: item,
          errorMessages: getErrors(fieldPath),
        };
        return isMultiline ? (
          <TextAreaField
            {...fieldProps}
            onChange={(event) => updateItem(event.target.value)}
          />
        ) : (
          <TextField {...fieldProps} onChange={(event) => updateItem(event.target.value)} />
        );
      }}
    />
  );
}
