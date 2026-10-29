"use client";

import { ContentEditorForm } from "@/components/admin/ContentEditorForm";
import { useContentBlockEditor } from "@/components/admin/useContentBlockEditor";
import { TextField } from "@/components/ui/TextField";
import type { ContactContent } from "@/lib/validations/content";

export function ContactContentForm({ initialValue }: { initialValue: ContactContent }) {
  const editor = useContentBlockEditor("site.contact", initialValue);
  const { value, updateValue, getErrors } = editor;

  return (
    <ContentEditorForm editor={editor}>
      <p className="max-w-prose text-muted">
        Anything left empty is hidden on the website.
      </p>
      <TextField
        label="WhatsApp number"
        name="whatsappNumber"
        inputMode="numeric"
        hint="Digits only, starting with the country code: 919812345678."
        value={value.whatsappNumber}
        onChange={(event) => updateValue({ whatsappNumber: event.target.value })}
        errorMessages={getErrors("whatsappNumber")}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        value={value.email}
        onChange={(event) => updateValue({ email: event.target.value })}
        errorMessages={getErrors("email")}
      />
      <TextField
        label="Instagram link"
        name="instagramUrl"
        type="url"
        hint="The full link, e.g. https://instagram.com/yourname. Visitors also get a “Message me” button that opens your Instagram DMs."
        value={value.instagramUrl}
        onChange={(event) => updateValue({ instagramUrl: event.target.value })}
        errorMessages={getErrors("instagramUrl")}
      />
      <TextField
        label="Instagram followers (optional)"
        name="instagramFollowersLabel"
        hint="Shown on the website, e.g. “12K+”. Leave empty while the number is small."
        value={value.instagramFollowersLabel}
        onChange={(event) => updateValue({ instagramFollowersLabel: event.target.value })}
        errorMessages={getErrors("instagramFollowersLabel")}
      />
      <TextField
        label="YouTube link"
        name="youtubeUrl"
        type="url"
        value={value.youtubeUrl}
        onChange={(event) => updateValue({ youtubeUrl: event.target.value })}
        errorMessages={getErrors("youtubeUrl")}
      />
      <TextField
        label="YouTube subscribers (optional)"
        name="youtubeSubscribersLabel"
        hint="Shown on the website, e.g. “12K+”. Leave empty while the number is small."
        value={value.youtubeSubscribersLabel}
        onChange={(event) => updateValue({ youtubeSubscribersLabel: event.target.value })}
        errorMessages={getErrors("youtubeSubscribersLabel")}
      />
      <TextField
        label="Facebook link"
        name="facebookUrl"
        type="url"
        value={value.facebookUrl}
        onChange={(event) => updateValue({ facebookUrl: event.target.value })}
        errorMessages={getErrors("facebookUrl")}
      />
      <TextField
        label="Facebook followers (optional)"
        name="facebookFollowersLabel"
        hint="Shown on the website, e.g. “12K+”. Leave empty while the number is small."
        value={value.facebookFollowersLabel}
        onChange={(event) => updateValue({ facebookFollowersLabel: event.target.value })}
        errorMessages={getErrors("facebookFollowersLabel")}
      />
      <TextField
        label="Location"
        name="location"
        hint="City or area you teach in, e.g. “Pune & online”."
        value={value.location}
        onChange={(event) => updateValue({ location: event.target.value })}
        errorMessages={getErrors("location")}
      />
    </ContentEditorForm>
  );
}
