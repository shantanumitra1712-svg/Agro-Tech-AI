import { useEffect, useState } from "react";
import { ArrowUpRight, CircleDollarSign, LoaderCircle, TrendingUp } from "lucide-react";
import Notice from "../components/Notice.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { api } from "../lib/api.js";

export default function MarketPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/market")
      .then(() => setError("A market data source responded, but no price data is configured."))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader eyebrow="MARKET PRICES" title="Make your next market move informed." description="Price information is useful only when its source, market, and date are clear." />
      <section className="market-empty card">
        <span className="market-empty-icon"><TrendingUp size={26} /></span>
        <p className="eyebrow">LIVE DATA NOT CONNECTED</p>
        <h2>No verified market feed is available yet.</h2>
        <p>AGMARKNET or a data.gov.in resource has not been verified and configured for this demo. We do not display fabricated live prices or unlabeled sample data.</p>
        {loading ? <div className="loading-inline"><LoaderCircle className="spin" size={17} /> Checking data-source status…</div> : error && <Notice kind="info">{error}</Notice>}
        <div className="market-next-steps">
          <span><CircleDollarSign size={17} /><b>Source</b> Verify a usable public API and its terms.</span>
          <span><ArrowUpRight size={17} /><b>Context</b> Add crop, market, unit, and update date.</span>
        </div>
      </section>
    </>
  );
}
