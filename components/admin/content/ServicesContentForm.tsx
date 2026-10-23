"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { SelectField, type SelectOption } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import {
  SERVICE_ICON_NAMES,
  type Service,
  type ServiceIconName,
  type ServicesContent,
} from "@/lib/validations/content";

const iconLabels: Record<ServiceIconName, string> = {
  flower: "Flower",
  "person-standing": "Person standing",
  "audio-waveform": "Sound wave",
  tent: "Tent",
  sunrise: "Sunrise",
  "heart-handshake": "Heart and hands",
  users: "Group of people",
};

const iconOptions: SelectOption[] = SERVICE_ICON_NAMES.map((iconName) => ({
  value: iconName,
  label: iconLabels[iconName],
}));

function isServiceIconName(value: string): value is ServiceIconName {
  return (SERVICE_ICON_NAMES as readonly string[]).includes(value);
}

/** "Sound Healing & Breath" → "sound-healing-breath" */
function createSlugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ServicesContentForm({ initialValue }: { initialValue: ServicesContent }) {
  const editor = useContentBlockEditor("home.services", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <ListEditor
        label="Services"
        itemName="service"
        items={value.items}
        onItemsChange={(items) => updateValue({ items })}
        createItem={(): Service => ({ slug: "", title: "", description: "", iconName: "flower" })}
        minimumItems={1}
        maximumItems={8}
        errorMessages={getErrors("items")}
        renderItem={(service, index, updateService) => {
          const path = `items.${index}`;
          return (
            <>
              <TextField
                label="Title"
                name={`${path}.title`}
                value={service.title}
                onChange={(event) => updateService({ ...service, title: event.target.value })}
                // A new service gets its link name from the title the first time it is typed.
                onBlur={() => {
                  if (service.slug === "") {
                    updateService({ ...service, slug: createSlugFromTitle(service.title) });
                  }
                }}
                errorMessages={getErrors(`${path}.title`)}
              />
              <TextAreaField
                label="Description"
                name={`${path}.description`}
                value={service.description}
                onChange={(event) =>
                  updateService({ ...service, description: event.target.value })
                }
                errorMessages={getErrors(`${path}.description`)}
              />
              <SelectField
                label="Icon"
                name={`${path}.iconName`}
                options={iconOptions}
                value={service.iconName}
                onChange={(event) => {
                  if (isServiceIconName(event.target.value)) {
                    updateService({ ...service, iconName: event.target.value });
                  }
                }}
                errorMessages={getErrors(`${path}.iconName`)}
              />
              <TextField
                label="Link name"
                name={`${path}.slug`}
                hint="Used in the menu link, e.g. yoga → /#yoga. Change it only if the menu is changed too."
                value={service.slug}
                onChange={(event) => updateService({ ...service, slug: event.target.value })}
                errorMessages={getErrors(`${path}.slug`)}
              />
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
