import { Fragment } from "react";
import { joinClassNames } from "@/lib/class-names";

const EMPHASIS_PATTERN = /(\*[^*]+\*)/g;

type EmphasisTextProps = {
  /** Admin-entered text; words wrapped in *stars* are set in italics. */
  text: string;
  emphasisClassName?: string;
};

/** Lets editable headlines keep the design's one-italic-word style without HTML in the database. */
export function EmphasisText({ text, emphasisClassName }: EmphasisTextProps) {
  return text.split(EMPHASIS_PATTERN).map((segment, index) => {
    const isEmphasis = segment.length > 2 && segment.startsWith("*") && segment.endsWith("*");
    return isEmphasis ? (
      <em key={index} className={joinClassNames("italic", emphasisClassName)}>
        {segment.slice(1, -1)}
      </em>
    ) : (
      <Fragment key={index}>{segment}</Fragment>
    );
  });
}
