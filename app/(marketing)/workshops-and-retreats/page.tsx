import { ServicePageArticle } from "@/components/marketing/ServicePageArticle";
import { SERVICE_PAGES } from "@/lib/content/service-pages";
import { getServicePageMetadata } from "@/lib/service-page-metadata";

const servicePage = SERVICE_PAGES["workshops-and-retreats"];

export function generateMetadata() {
  return getServicePageMetadata(servicePage);
}

export default function WorkshopsAndRetreatsPage() {
  return <ServicePageArticle servicePage={servicePage} />;
}
