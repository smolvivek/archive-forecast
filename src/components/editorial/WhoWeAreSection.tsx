import type { OraclePayload } from "@/types/forecast";

const CITIES = ["Mumbai", "Tokyo", "New York", "Shanghai", "Seoul", "Paris"];

export default function WhoWeAreSection({ payload }: { payload: OraclePayload }) {
  const cal = payload.calibration;
  return (
    <section id="who-we-are" className="scroll-mt-12 bg-paper-alt py-20 md:py-28" aria-labelledby="who-t">
      <div className="grid-editorial gap-y-8">
        <div className="lg:!col-span-7">
          <p className="text-[14px] font-medium text-vermilion">Who we are</p>
          <h2 id="who-t" className="font-display-tight mt-2 text-[clamp(2.8rem,7vw,6rem)]">Fashion forecasting without the velvet rope.</h2>
          <p className="mt-6 max-w-[56ch] text-[18px] leading-relaxed">
            Archive // Oracle tells you what people will be wearing next, and why we think so. It’s written for anyone who gets dressed, not just people who work in fashion.
            For every trend we show the evidence, then show you how to wear it on a normal Tuesday.
          </p>
        </div>

        <div className="lg:!col-span-7 rule-top pt-4">
          <h3 className="font-display-tight text-3xl">Why we exist</h3>
          <p className="mt-3 max-w-[56ch] text-[17px] leading-relaxed">
            We’re an independent fashion intelligence publication. We take the data that usually stays upstream, runway counts and fabric-fair reports, and turn it into practical, jargon-free outfit guides for everyday city dressers in {CITIES.slice(0, -1).join(", ")} and {CITIES.at(-1)}.
            There are no paid brand placements here: nobody pays to be featured, and what’s featured is decided by the evidence.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 lg:!col-span-12">
          <div className="rule-top pt-4">
            <h3 className="font-display-tight text-3xl">Who it’s for</h3>
            <p className="mt-3 text-[16px] leading-relaxed">
              People getting dressed for the commute, the gym, the airport and the weekend in {CITIES.slice(0, -1).join(", ")} and {CITIES.at(-1)}, and anywhere else.
              Streetwear, everyday basics and outdoor gear matter as much to us as anything on a catwalk.
            </p>
          </div>
          <div className="rule-top pt-4">
            <h3 className="font-display-tight text-3xl">How a forecast earns its place</h3>
            <p className="mt-3 text-[16px] leading-relaxed">
              We only publish a trend when at least three separate sources back it, and they can’t all be the same kind (say, a famous person wearing it plus a fabric fair).
              If it doesn’t make the cut, we hold it back. Right now that’s {payload.modules.length} forecasts, backed by {payload.signalCount} sources we’ve checked.
            </p>
          </div>
          <div className="rule-top pt-4">
            <h3 className="font-display-tight text-3xl">What we won’t pretend</h3>
            <p className="mt-3 text-[16px] leading-relaxed">
              Our “how sure are we” ratings are our own judgement, not science. The outfit photos are stock photos that show an idea being worn, not runway images.
              We also keep a scorecard of our calls: {cal.total} so far, {cal.PENDING} still waiting for real sales to show if we were right. The first check-in is 31 July 2027.
            </p>
          </div>
        </div>

        <div className="lg:!col-span-8">
          <h3 className="font-display-tight text-3xl">The small print</h3>
          <div className="mt-3 max-w-[62ch] space-y-3 text-[16px] leading-relaxed">
            <p>
              Every figure and quote here is copied from the page it links to, and a script checks the quote really appears there before we use it.
              Our sources lean on the Paris and Milan runways, a big Paris fabric fair and the fashion press, so the forecasts are global, not tied to one city.
              Calls for Fall/Winter 2027–28 are made before those runway shows happen, so they rest on fabric makers and forecasters.
            </p>
            <p>
              Two caveats: Heuritech doesn’t say exactly what its percentages measure, and T-Fashion’s figures are its own count, which we can’t check. We show them and say so.
              We don’t quote designers directly yet, because we haven’t been able to check those quotes.
            </p>
            <p>
              Photography is free-licence stock from Unsplash and Pexels, credited on every look. Museum material (The Met and the Victoria and Albert Museum) appears only in the backstory panels, and those images keep the museum’s own rights.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
