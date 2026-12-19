import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { InstanceLookup } from "@/components/reporting/InstanceLookup";
import { ReportingNav } from "@/components/reporting/ReportingNav";

export const metadata: Metadata = {
  title: "Instance lookup · Hummingbot Reporting",
  description: "Look up the volume a Hummingbot instance has reported, by its anonymized instance ID.",
};

export default function InstancePage() {
  return (
    <>
      <SiteHeader />
      <ReportingNav />
      <InstanceLookup />
      <SiteFooter />
    </>
  );
}
