import { buildMetadata } from "@/utils/seo";

export const metadata = buildMetadata({
  path: "/free-trial-booking",
  noindex: true,
  region: "us",
});

export default function FreeTrialBookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
