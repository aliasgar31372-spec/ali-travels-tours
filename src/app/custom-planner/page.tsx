import type { Metadata } from "next";
import { Map } from "lucide-react";
import { CustomPlannerForm } from "@/components/forms/CustomPlannerForm";

export const metadata: Metadata = {
  title: "Custom Holiday Planner",
  description:
    "Design a personalized holiday enquiry with your preferred destinations, departure city, budget, dates, and holiday style.",
};

export default async function CustomPlannerPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  const { destination = "" } = await searchParams;

  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="max-w-3xl">
        <p className="eyebrow">Bespoke Design</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy sm:text-5xl">
          Custom Holiday Planner
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Every memorable journey begins with a thoughtful brief. Share your destination ideas, departure city, approximate dates, and special requests so we can prepare a tailored review.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-navy/10 bg-white p-6 shadow-editorial sm:p-10">
        <div className="mb-6 flex items-center gap-2.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold-light">
            <Map className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-navy">
            Tell Us About Your Ideal Journey
          </h2>
        </div>
        <CustomPlannerForm defaultDestination={destination} />
      </div>
    </div>
  );
}
