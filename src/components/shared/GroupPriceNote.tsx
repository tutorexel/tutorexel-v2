import RegionLink from "@/components/shared/RegionLink";
import { GROUP_PRICING, getRegionalPricing, type RegionCode } from "@/data/pricing";
import "./GroupPriceNote.css";

/**
 * States the small group price on a plan card, next to the one-to-one price, and links
 * straight to group enrolment. Renders nothing for plans without a group option.
 */
export default function GroupPriceNote({ planId, region }: { planId: string; region: RegionCode }) {
  const isPremium = planId === "premium-plan";
  if (region === "in" || (planId !== "live-online-coaching" && !isPremium)) return null;

  const { currency } = getRegionalPricing(region);
  const amount = isPremium ? GROUP_PRICING.threeSubjects : GROUP_PRICING.oneSubject;

  return (
    <RegionLink
      href={`/enroll?offering=live-online-coaching&type=group&subjects=${isPremium ? 3 : 1}&currency=${currency}`}
      region={region}
      className="group-price-note"
    >
      <span>Price above is one-to-one. Small group (up to 4 students):</span>
      <strong>
        ${amount} {currency}/month {isPremium ? "for 3 subjects" : "per subject"}
      </strong>
    </RegionLink>
  );
}
