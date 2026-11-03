import { CourseList, getCourseListMetadata } from "@/app/(marketing)/courses/_components/CourseList";

export const metadata = getCourseListMetadata(1);

/** Page 1 of the library. It reads nothing from the request, so it is built once and cached. */
export default function CoursesPage() {
  return <CourseList pageNumber={1} />;
}
