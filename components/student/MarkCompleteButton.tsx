import { Check, RotateCcw } from "lucide-react";
import { ActionButton } from "@/components/ui/ActionButton";
import { setLessonCompletedAction } from "@/lib/progress-actions";

type MarkCompleteButtonProps = {
  lessonId: string;
  isCompleted: boolean;
};

export function MarkCompleteButton({ lessonId, isCompleted }: MarkCompleteButtonProps) {
  return (
    <ActionButton
      action={setLessonCompletedAction.bind(null, lessonId, !isCompleted)}
      variant={isCompleted ? "outline" : "secondary"}
    >
      {isCompleted ? (
        <>
          <RotateCcw size={16} aria-hidden /> Mark as not done
        </>
      ) : (
        <>
          <Check size={16} aria-hidden /> Mark as complete
        </>
      )}
    </ActionButton>
  );
}
