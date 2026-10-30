"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { ListEditor } from "@/components/admin/ListEditor";
import { MediaField } from "@/components/admin/MediaField";
import { ALTERNATIVE_TEXT_HINT } from "@/components/admin/content/field-hints";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { StudioEssential, StudioEssentialsContent } from "@/lib/validations/content";

type StudioEssentialsContentFormProps = {
  initialValue: StudioEssentialsContent;
  isUploadEnabled: boolean;
};

function createStudioEssential(): StudioEssential {
  return {
    title: "",
    description: "",
    category: "",
    retailerName: "",
    affiliateUrl: "",
    imageSource: "",
    imageAlternativeText: "",
    imageFraming: "",
  };
}

export function StudioEssentialsContentForm({ initialValue, isUploadEnabled }: StudioEssentialsContentFormProps) {
  const editor = useContentBlockEditor("shop.essentials", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <TextAreaField
        label="Introduction"
        name="introduction"
        rows={2}
        value={value.introduction}
        onChange={(event) => updateValue({ introduction: event.target.value })}
        errorMessages={getErrors("introduction")}
      />
      <TextAreaField
        label="Affiliate disclosure"
        name="disclosure"
        rows={3}
        hint="Shown above the products. Required by Amazon and most affiliate programs, and by law in many countries."
        value={value.disclosure}
        onChange={(event) => updateValue({ disclosure: event.target.value })}
        errorMessages={getErrors("disclosure")}
      />
      <ListEditor
        label="Products"
        itemName="product"
        items={value.items}
        onItemsChange={(items) => updateValue({ items })}
        createItem={createStudioEssential}
        maximumItems={48}
        errorMessages={getErrors("items")}
        renderItem={(product, index, updateProduct) => {
          const path = `items.${index}`;
          return (
            <>
              <TextField
                label="Product name"
                name={`${path}.title`}
                value={product.title}
                onChange={(event) => updateProduct({ ...product, title: event.target.value })}
                errorMessages={getErrors(`${path}.title`)}
              />
              <TextAreaField
                label="Why you recommend it"
                name={`${path}.description`}
                rows={2}
                value={product.description}
                onChange={(event) => updateProduct({ ...product, description: event.target.value })}
                errorMessages={getErrors(`${path}.description`)}
              />
              <TextField
                label="Affiliate link"
                name={`${path}.affiliateUrl`}
                type="url"
                inputMode="url"
                hint="The full link from Amazon Associates or the brand's program, starting https://."
                value={product.affiliateUrl}
                onChange={(event) => updateProduct({ ...product, affiliateUrl: event.target.value })}
                errorMessages={getErrors(`${path}.affiliateUrl`)}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  label="Category (optional)"
                  name={`${path}.category`}
                  hint="e.g. Mats, Props, Sound healing."
                  value={product.category}
                  onChange={(event) => updateProduct({ ...product, category: event.target.value })}
                  errorMessages={getErrors(`${path}.category`)}
                />
                <TextField
                  label="Shop name (optional)"
                  name={`${path}.retailerName`}
                  hint="e.g. Amazon. The button reads “View on Amazon”."
                  value={product.retailerName}
                  onChange={(event) => updateProduct({ ...product, retailerName: event.target.value })}
                  errorMessages={getErrors(`${path}.retailerName`)}
                />
              </div>
              <MediaField
                label="Photo"
                name={`${path}.imageSource`}
                kind="image"
                hint="Your own photo of it works best. Any shape — choose below how it fits. JPG, PNG or WebP, under 10 MB."
                value={product.imageSource}
                onChange={(imageSource) => updateProduct({ ...product, imageSource })}
                framing={{
                  value: product.imageFraming,
                  onChange: (imageFraming) => updateProduct({ ...product, imageFraming }),
                  previews: [{ label: "Product card", aspectClassName: "aspect-square" }],
                }}
                isUploadEnabled={isUploadEnabled}
                errorMessages={getErrors(`${path}.imageSource`)}
              />
              {product.imageSource && (
                <TextField
                  label="Photo description"
                  name={`${path}.imageAlternativeText`}
                  hint={ALTERNATIVE_TEXT_HINT}
                  value={product.imageAlternativeText}
                  onChange={(event) => updateProduct({ ...product, imageAlternativeText: event.target.value })}
                  errorMessages={getErrors(`${path}.imageAlternativeText`)}
                />
              )}
            </>
          );
        }}
      />
    </ContentEditorForm>
  );
}
