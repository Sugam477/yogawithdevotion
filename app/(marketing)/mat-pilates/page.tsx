import { ServicePageArticle } from "@/components/marketing/ServicePageArticle";
import { SERVICE_PAGES } from "@/lib/content/service-pages";
import { getServicePageMetadata } from "@/lib/service-page-metadata";

const servicePage = SERVICE_PAGES["mat-pilates"];

export function generateMetadata() {
  return getServicePageMetadata(servicePage);
}

export default function MatPilatesPage() {
  return <ServicePageArticle servicePage={servicePage} />;
}
