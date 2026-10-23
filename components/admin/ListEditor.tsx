"use client";

import { ChevronDown, ChevronUp, Plus, Trash } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";

type ListEditorProps<Item> = {
  label: string;
  /** Singular noun for one entry: "question", "service". */
  itemName: string;
  items: Item[];
  onItemsChange: (items: Item[]) => void;
  createItem: () => Item;
  renderItem: (item: Item, index: number, updateItem: (item: Item) => void) => ReactNode;
  maximumItems?: number;
  minimumItems?: number;
  /** Errors about the list as a whole, e.g. "at least one". */
  errorMessages?: string[];
};

const iconButtonClassName =
  "grid size-11 place-items-center rounded-full border border-line text-muted transition-colors hover:text-ink disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron";

/** Add, remove and reorder a list of entries. Each entry's fields come from renderItem. */
export function ListEditor<Item>({
  label,
  itemName,
  items,
  onItemsChange,
  createItem,
  renderItem,
  maximumItems,
  minimumItems = 0,
  errorMessages,
}: ListEditorProps<Item>) {
  const canAddItem = maximumItems === undefined || items.length < maximumItems;
  const canRemoveItem = items.length > minimumItems;

  function replaceItem(index: number, item: Item) {
    onItemsChange(items.map((existingItem, itemIndex) => (itemIndex === index ? item : existingItem)));
  }

  function moveItem(fromIndex: number, toIndex: number) {
    const reorderedItems = [...items];
    const [movedItem] = reorderedItems.splice(fromIndex, 1);
    reorderedItems.splice(toIndex, 0, movedItem);
    onItemsChange(reorderedItems);
  }

  function removeItem(index: number) {
    onItemsChange(items.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-4 text-lg font-semibold text-ink">{label}</legend>

      {items.length === 0 && (
        <p className="rounded-xl border border-dashed border-line px-5 py-6 text-muted">
          No {itemName}s yet.
        </p>
      )}

      <ol className="flex flex-col gap-4">
        {items.map((item, index) => {
          const position = index + 1;
          return (
            // Index keys are fine here: every field is controlled, so nothing
            // is left behind in the DOM when entries move.
            <li key={index} className="rounded-xl border border-line bg-surface p-5 md:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold uppercase tracking-wide text-faint">
                  {itemName} {position}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => moveItem(index, index - 1)}
                    disabled={index === 0}
                    aria-label={`Move ${itemName} ${position} up`}
                    className={iconButtonClassName}
                  >
                    <ChevronUp size={18} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(index, index + 1)}
                    disabled={index === items.length - 1}
                    aria-label={`Move ${itemName} ${position} down`}
                    className={iconButtonClassName}
                  >
                    <ChevronDown size={18} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={!canRemoveItem}
                    aria-label={`Remove ${itemName} ${position}`}
                    className={`${iconButtonClassName} hover:border-danger hover:text-danger`}
                  >
                    <Trash size={18} aria-hidden />
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-5">
                {renderItem(item, index, (updatedItem) => replaceItem(index, updatedItem))}
              </div>
            </li>
          );
        })}
      </ol>

      {Boolean(errorMessages?.length) && (
        <p className="text-sm text-danger">{errorMessages?.join(" ")}</p>
      )}

      {canAddItem && (
        <Button
          variant="outline"
          onClick={() => onItemsChange([...items, createItem()])}
          className="self-start"
        >
          <Plus size={18} aria-hidden /> Add {itemName}
        </Button>
      )}
    </fieldset>
  );
}
