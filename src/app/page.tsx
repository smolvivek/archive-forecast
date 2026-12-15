import oracleJson from "@data/forecasts/oracle.json";
import type { OraclePayload } from "@/types/forecast";
import VisualHero from "@/components/editorial/VisualHero";
import OracleBoard from "@/components/editorial/OracleBoard";
import TopNav from "@/components/editorial/TopNav";
import WhoWeAreSection from "@/components/editorial/WhoWeAreSection";

const payload = oracleJson as unknown as OraclePayload;

export default function Page() {
  return (
    <main id="top">
      <TopNav />
      <VisualHero payload={payload} />
      <OracleBoard payload={payload} />
      <WhoWeAreSection payload={payload} />
      <footer className="py-8">
        <p className="grid-editorial stamp text-ink-soft">Archive // Oracle · {payload.generatedAt}</p>
      </footer>
    </main>
  );
}
