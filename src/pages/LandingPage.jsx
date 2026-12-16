import { Link } from "react-router-dom";
import {
  ArrowDownRight, ArrowRight, Bot, CloudSun, Droplets, Leaf, Menu, ShieldCheck, Sprout, TrendingUp,
} from "lucide-react";

const features = [
  { icon: CloudSun, label: "Local weather", description: "Find a place and get a real forecast for your area." },
  { icon: Droplets, label: "Smarter irrigation", description: "Use field moisture and rain probability to guide a check." },
  { icon: Bot, label: "Local AI assistant", description: "Ask practical questions using an optional local model." },
  { icon: ShieldCheck, label: "Honest by design", description: "See what is live, what is a prototype, and what needs setup." },
];

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link className="landing-brand" to="/"><span className="brand-icon"><Leaf size={21} /></span> agrotech<span className="brand-accent">.</span></Link>
        <nav aria-label="Main navigation">
          <a href="#how-it-helps">How it helps</a>
          <Link to="/login">Sign in</Link>
          <Link className="button button-primary nav-cta" to="/app">Explore workspace <ArrowRight size={17} /></Link>
        </nav>
        <Link className="button button-primary mobile-landing-cta" to="/app" aria-label="Explore workspace"><ArrowRight size={19} /></Link>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-badge"><span /> Practical tools for everyday farming</div>
            <h1>Grow with<br /><span>more confidence.</span></h1>
            <p className="hero-description">Clear weather, water, and crop information — brought together to help you make your next field decision.</p>
            <div className="hero-actions">
              <Link className="button button-primary button-large" to="/app">Explore the workspace <ArrowRight size={18} /></Link>
              <a className="text-link" href="#how-it-helps">See what you can do <ArrowDownRight size={17} /></a>
            </div>
            <p className="hero-note"><ShieldCheck size={16} /> No paid AI or weather services. Guest mode available.</p>
          </div>
          <div className="hero-visual" aria-label="Illustration of growing crops under a bright sky">
            <div className="sun-orb" />
            <div className="field-card">
              <div className="field-card-top"><span><span className="live-dot" /> FIELD NOTES</span><Sprout size={19} /></div>
              <div className="field-illustration" aria-hidden="true">
                <div className="cloud cloud-one" /><div className="cloud cloud-two" />
                <div className="hill hill-back" /><div className="hill hill-front" />
                <div className="plant plant-one"><i /><b /></div><div className="plant plant-two"><i /><b /></div><div className="plant plant-three"><i /><b /></div>
              </div>
              <div className="field-card-bottom"><span>Start with your location</span><span className="round-arrow"><ArrowRight size={16} /></span></div>
            </div>
            <div className="floating-weather"><CloudSun size={20} /><span><b>Weather-aware</b><small>Plan with a local forecast</small></span></div>
            <div className="floating-leaf"><Leaf size={24} /></div>
          </div>
        </section>

        <section className="feature-section" id="how-it-helps">
          <div className="section-heading">
            <p className="eyebrow">TOOLS FOR THE FIELD</p>
            <h2>Small decisions. Better informed.</h2>
            <p>A useful starting point for your farm, with clear limits and no made-up results.</p>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, label, description }, index) => (
              <article className="feature-card" key={label}>
                <span className="feature-icon"><Icon size={21} /></span>
                <span className="feature-number">0{index + 1}</span>
                <h3>{label}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="landing-bottom">
          <div><p className="eyebrow">YOUR FARM, YOUR CALL</p><h2>Start with one good question.</h2></div>
          <Link to="/app" className="button button-primary button-large">Open Agrotech AI <ArrowRight size={18} /></Link>
        </section>
      </main>
      <footer className="landing-footer">
        <Link className="landing-brand" to="/"><span className="brand-icon"><Leaf size={18} /></span> agrotech<span className="brand-accent">.</span></Link>
        <span>Decision support for your farm — not a substitute for local expertise.</span>
        <Link to="/app/markets"><TrendingUp size={15} /> Integrations</Link>
      </footer>
    </div>
  );
}
