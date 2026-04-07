import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  ArrowRight,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  CircuitBoard,
  Clock3,
  Cpu,
  DollarSign,
  Factory,
  FileText,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  Wrench,
  X,
  Layers3,
  MapPinned,
  Users,
  Building2,
  ScanSearch,
  Link2,
} from "lucide-react";

const manufacturerPool = [
  {
    name: "FrontRange Circuits",
    region: "Domestic",
    certifications: ["ITAR", "ISO 9001"],
    strengths: ["8-20 layers", "fast-turn prototypes", "defense-friendly"],
    speed: 92,
    cost: 62,
    compliance: 96,
    fitFor: ["Domestic", "ITAR", "LowVolume", "MidVolume"],
  },
  {
    name: "Pacific Volume PCB",
    region: "Offshore",
    certifications: ["ISO 13485", "UL"],
    strengths: ["high-volume", "cost efficiency", "assembly coordination"],
    speed: 74,
    cost: 91,
    compliance: 72,
    fitFor: ["HighVolume", "CostSensitive"],
  },
  {
    name: "Summit Precision Fab",
    region: "Domestic",
    certifications: ["AS9100", "ITAR"],
    strengths: ["tight tolerances", "advanced stackups", "aerospace"],
    speed: 80,
    cost: 68,
    compliance: 97,
    fitFor: ["Domestic", "ITAR", "Advanced"],
  },
  {
    name: "Atlas Electronics Manufacturing",
    region: "Nearshore",
    certifications: ["ISO 9001", "IPC-A-610"],
    strengths: ["balanced cost/speed", "medium volumes", "assembly support"],
    speed: 86,
    cost: 79,
    compliance: 81,
    fitFor: ["MidVolume", "Balanced"],
  },
];

const team = [
  { name: "Kylie Auerbach", role: "Product / GTM" },
  { name: "Grant Hall", role: "Strategy" },
  { name: "Brandon Lee", role: "Customer Discovery" },
  { name: "Chimmy Megafu", role: "Market / Positioning" },
  { name: "Penelope Reille", role: "Finance / Pricing" },
];

const initialState = {
  company: "",
  productName: "",
  projectSummary: "",
  layerCount: "8",
  annualVolume: "10000",
  tolerance: "standard",
  compliance: "none",
  geography: "balanced",
  budgetPriority: "balanced",
  files: {
    gerbers: false,
    bom: false,
    assembly: false,
    stackup: false,
  },
};

function scoreProject(data) {
  let score = 88;
  const issues = [];
  const recommendations = [];

  if (!data.files.gerbers) {
    score -= 18;
    issues.push({ severity: "High", title: "Gerber package missing", detail: "Manufacturers cannot assess fabrication readiness without fabrication files." });
    recommendations.push("Upload a complete Gerber package with drill files and fabrication notes.");
  }
  if (!data.files.bom) {
    score -= 16;
    issues.push({ severity: "High", title: "BOM missing", detail: "Sourcing and assembly risk cannot be evaluated without part-level data." });
    recommendations.push("Add a bill of materials with manufacturer part numbers and alternates.");
  }
  if (!data.files.assembly) {
    score -= 10;
    issues.push({ severity: "Medium", title: "Assembly package incomplete", detail: "Pick-and-place data and assembly drawings reduce quoting back-and-forth." });
    recommendations.push("Include centroid/pick-and-place files plus an assembly drawing.");
  }
  if (!data.files.stackup) {
    score -= 6;
    issues.push({ severity: "Medium", title: "Stackup details missing", detail: "Layer stack and impedance needs affect factory fit and cost." });
    recommendations.push("Provide target stackup, copper weights, and controlled impedance requirements.");
  }

  const layerCount = Number(data.layerCount);
  const annualVolume = Number(data.annualVolume);

  if (layerCount >= 12) {
    score -= 8;
    issues.push({ severity: "Medium", title: "Advanced fabrication complexity", detail: "Higher layer counts narrow the list of qualified manufacturers and raise yield sensitivity." });
    recommendations.push("Validate drill aspect ratio, via strategy, and stackup feasibility before release.");
  }

  if (annualVolume >= 50000) {
    score -= 8;
    issues.push({ severity: "Medium", title: "Scale-up risk", detail: "A design that works in prototype may still fail economically at higher production volumes." });
    recommendations.push("Run a cost-at-scale review and identify yield-sensitive features before selecting a factory.");
  }

  if (data.tolerance === "tight") {
    score -= 7;
    issues.push({ severity: "Medium", title: "Tight tolerance request", detail: "Tight tolerances reduce manufacturing options and can increase quote variance." });
    recommendations.push("Review whether all tight tolerances are truly required or can be relaxed.");
  }

  if (data.compliance === "itar") {
    score -= 5;
    issues.push({ severity: "Low", title: "Compliance constraint narrows supplier pool", detail: "ITAR requirements reduce the manufacturer set and increase routing importance." });
    recommendations.push("Limit recommendations to domestic, ITAR-capable manufacturing partners.");
  }

  score = Math.max(22, Math.min(score, 98));

  let readiness = "Production-ready";
  if (score < 80) readiness = "Needs work";
  if (score < 60) readiness = "High-risk";

  const fitTags = [];
  if (data.compliance === "itar") fitTags.push("ITAR");
  if (data.geography === "domestic") fitTags.push("Domestic");
  if (annualVolume <= 10000) fitTags.push("LowVolume");
  if (annualVolume > 10000 && annualVolume < 50000) fitTags.push("MidVolume");
  if (annualVolume >= 50000) fitTags.push("HighVolume");
  if (layerCount >= 12 || data.tolerance === "tight") fitTags.push("Advanced");
  if (data.budgetPriority === "cost") fitTags.push("CostSensitive");
  if (data.budgetPriority === "balanced") fitTags.push("Balanced");

  const manufacturers = manufacturerPool
    .map((m) => {
      const matchScore = fitTags.reduce((acc, tag) => acc + (m.fitFor.includes(tag) ? 14 : 0), 40)
        + Math.round((m.speed + m.cost + m.compliance) / 12);
      return { ...m, matchScore: Math.min(matchScore, 99) };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  return {
    score,
    readiness,
    issues,
    recommendations: Array.from(new Set(recommendations)),
    manufacturers,
  };
}

function ShellCard({ children, className = "" }) {
  return (
    <Card className={`rounded-[28px] border border-emerald-400/10 bg-white/6 backdrop-blur-xl shadow-[0_10px_50px_rgba(0,0,0,0.28)] ${className}`}>
      {children}
    </Card>
  );
}

function SectionHeading({ eyebrow, title, description, align = "left" }) {
  return (
    <div className={`space-y-2 ${align === "center" ? "text-center mx-auto" : ""}`}>
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-emerald-300/75">{eyebrow}</p>
      <h2 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">{title}</h2>
      <p className={`text-sm leading-6 text-emerald-50/70 ${align === "center" ? "max-w-2xl mx-auto" : "max-w-3xl"}`}>{description}</p>
    </div>
  );
}

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <ShellCard>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-emerald-100/70">{label}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-white">{value}</p>
            {hint ? <p className="mt-1 text-xs text-emerald-100/60">{hint}</p> : null}
          </div>
          <div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/10 p-3 text-emerald-100">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </ShellCard>
  );
}

function NavButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm transition ${active ? "bg-white text-[#052814]" : "text-emerald-50/74 hover:bg-white/8 hover:text-white"}`}
    >
      {label}
    </button>
  );
}

function SiteChrome({ currentPage, setCurrentPage, children }) {
  const [open, setOpen] = useState(false);
  const pages = [
    { id: "home", label: "Home" },
    { id: "product", label: "Product" },
    { id: "pricing", label: "Pricing" },
    { id: "about", label: "About" },
    { id: "dashboard", label: "Demo Dashboard" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#021d10] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(52,211,153,0.18),transparent_28%),radial-gradient(circle_at_top_right,rgba(134,239,172,0.12),transparent_22%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_25%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="pointer-events-none absolute left-0 top-0 h-[360px] w-[360px] rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[420px] w-[420px] rounded-full bg-green-300/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 py-6 md:px-8 md:py-8">
        <div className="sticky top-4 z-30 mb-8">
          <div className="rounded-[26px] border border-white/10 bg-[#052814]/70 px-4 py-3 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] md:px-5">
            <div className="flex items-center justify-between gap-4">
              <button onClick={() => setCurrentPage("home")} className="flex items-center gap-3 text-left">
                <div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/10 p-2 text-emerald-100">
                  <CircuitBoard className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold tracking-[0.18em] text-white">PCB-EZ</p>
                  <p className="text-xs text-emerald-50/60">Manufacturing intelligence platform</p>
                </div>
              </button>

              <div className="hidden items-center gap-2 md:flex">
                {pages.map((page) => (
                  <NavButton key={page.id} label={page.label} active={currentPage === page.id} onClick={() => setCurrentPage(page.id)} />
                ))}
              </div>

              <div className="hidden md:block">
                <Button className="rounded-2xl bg-white text-[#052814] hover:bg-emerald-50" onClick={() => setCurrentPage("dashboard")}>
                  Open demo
                </Button>
              </div>

              <button
                className="rounded-2xl border border-white/10 bg-white/5 p-2 md:hidden"
                onClick={() => setOpen((v) => !v)}
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

            {open ? (
              <div className="mt-4 flex flex-col gap-2 md:hidden">
                {pages.map((page) => (
                  <button
                    key={page.id}
                    onClick={() => {
                      setCurrentPage(page.id);
                      setOpen(false);
                    }}
                    className={`rounded-2xl px-4 py-3 text-left text-sm ${currentPage === page.id ? "bg-white text-[#052814]" : "bg-white/5 text-emerald-50/80"}`}
                  >
                    {page.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {children}

        <footer className="mt-16 border-t border-white/10 py-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-lg font-semibold">PCB-EZ</p>
              <p className="mt-1 text-sm text-emerald-50/62">Validate. Fix. Match. Before manufacturing.</p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-emerald-50/62">
              <button onClick={() => setCurrentPage("product")} className="hover:text-white">Product</button>
              <button onClick={() => setCurrentPage("pricing")} className="hover:text-white">Pricing</button>
              <button onClick={() => setCurrentPage("about")} className="hover:text-white">About</button>
              <button onClick={() => setCurrentPage("dashboard")} className="hover:text-white">Demo Dashboard</button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function HomePage({ setCurrentPage }) {
  return (
    <div className="space-y-8">
      <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <ShellCard className="border-emerald-300/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))]">
          <CardContent className="p-8 md:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-50 hover:bg-emerald-300/10">
                PCB-EZ
              </Badge>
              <Badge variant="secondary" className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-emerald-50/80">
                SaaS Platform
              </Badge>
            </div>

            <div className="mt-6 flex items-center gap-3 text-emerald-200/70">
              <CircuitBoard className="h-5 w-5" />
              <span className="text-sm">Manufacturing intelligence for hardware teams</span>
            </div>

            <h1 className="mt-5 max-w-4xl text-4xl font-semibold tracking-[-0.04em] text-white md:text-6xl">
              Turn PCB handoff into a clean, confident, production-ready decision.
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-7 text-emerald-50/72 md:text-lg">
              PCB-EZ helps hardware teams validate documentation, surface manufacturability risk, prioritize fixes,
              and match with best-fit manufacturers before costly back-and-forth begins.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button className="rounded-2xl border border-emerald-200/20 bg-white text-[#052814] shadow-lg shadow-emerald-950/30 hover:bg-emerald-50" onClick={() => setCurrentPage("dashboard")}>
                Launch demo dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" className="rounded-2xl border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white" onClick={() => setCurrentPage("product")}>
                Explore product
              </Button>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-emerald-200/60">Core workflow</p>
                <p className="mt-2 text-sm text-white">Upload files → score readiness → fix issues → match manufacturers</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-emerald-200/60">Target users</p>
                <p className="mt-2 text-sm text-white">Venture-backed hardware teams and lean engineering teams</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-emerald-200/60">Why it matters</p>
                <p className="mt-2 text-sm text-white">Reduce avoidable delays, redesigns, and poor-fit manufacturer selection</p>
              </div>
            </div>
          </CardContent>
        </ShellCard>

        <div className="grid gap-4">
          <Stat icon={AlertTriangle} label="Production friction" value="70%" hint="of first runs can fail due to preventable issues" />
          <Stat icon={ScanSearch} label="DFM-driven failures" value="40%" hint="major source of avoidable manufacturing pain" />
          <Stat icon={BarChart3} label="PCB market" value="$107B" hint="large and growing opportunity" />
        </div>
      </motion.section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { icon: Upload, title: "Standardize inputs", text: "Collect the design package and production targets in one place." },
          { icon: Wrench, title: "Prioritize fixes", text: "Turn hidden friction into clear, actionable remediation steps." },
          { icon: Factory, title: "Route intelligently", text: "Recommend manufacturers by compliance, capability, speed, and cost." },
        ].map((item) => (
          <ShellCard key={item.title}>
            <CardContent className="p-6">
              <div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/10 p-3 text-emerald-100 w-fit">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-xl font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-emerald-50/70">{item.text}</p>
            </CardContent>
          </ShellCard>
        ))}
      </section>

      <ShellCard>
        <CardContent className="p-8 md:p-10">
          <SectionHeading
            eyebrow="How it works"
            title="A simple workflow built for high-stakes hardware handoff"
            description="The platform experience should feel crisp and low-friction while still reflecting the seriousness of manufacturing decisions."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {[
              ["1", "Upload", "Gerbers, BOM, assembly files, stackup, constraints"],
              ["2", "Analyze", "Readiness score, issue detection, documentation gaps"],
              ["3", "Remediate", "Fix recommendations with clear next steps"],
              ["4", "Match", "Top-fit manufacturer shortlist and quote handoff"],
            ].map(([n, title, text]) => (
              <div key={n} className="rounded-2xl border border-white/10 bg-black/10 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#052814] font-semibold">{n}</div>
                <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm text-emerald-50/68">{text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </ShellCard>
    </div>
  );
}

function ProductPage({ setCurrentPage }) {
  return (
    <div className="space-y-8">
      <ShellCard>
        <CardContent className="p-8 md:p-10">
          <SectionHeading
            eyebrow="Product"
            title="The production-readiness layer between design and manufacturing"
            description="PCB-EZ is designed to sit in the messy space where boards are technically designed but not truly ready for scale, quoting, or confident supplier selection."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: FileText, title: "Design package intake", text: "Capture design assets, constraints, and production goals in one standardized workflow." },
              { icon: BarChart3, title: "Readiness scoring", text: "Summarize production risk in a single score with visible reasoning and severity." },
              { icon: Wrench, title: "Remediation roadmap", text: "Show what needs to be added, corrected, or de-risked before quote requests." },
              { icon: Factory, title: "Manufacturer matching", text: "Recommend the strongest-fit suppliers for speed, compliance, and complexity needs." },
            ].map((feature) => (
              <div key={feature.title} className="rounded-2xl border border-white/10 bg-black/10 p-5">
                <div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/10 p-3 text-emerald-100 w-fit">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-emerald-50/68">{feature.text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </ShellCard>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <ShellCard>
          <CardContent className="p-8">
            <SectionHeading
              eyebrow="Who it is for"
              title="Built for teams in the dangerous middle"
              description="The biggest pain is not idea stage and not mature manufacturing. It is the transition from prototype to production when knowledge gaps become expensive."
            />
            <div className="mt-6 space-y-3">
              {[
                "Venture-backed hardware startups",
                "Lean electronics teams without manufacturing engineering depth",
                "Teams entering first production runs or scaling volume",
                "Compliance-sensitive or domestic-routing projects",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/4 p-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-200" />
                  <p className="text-sm text-emerald-50/74">{item}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </ShellCard>

        <ShellCard>
          <CardContent className="p-8">
            <SectionHeading
              eyebrow="Why it wins"
              title="Better than a quote portal. Cleaner than a consulting-heavy workflow."
              description="The product creates value by owning the coordination logic before the factory interaction starts."
            />
            <div className="mt-6 grid gap-3">
              {[
                [Link2, "Manufacturer-agnostic", "Recommendations are about fit, not pushing a single supplier."],
                [ShieldCheck, "Documentation alignment", "Reduce missing-package friction before anyone asks for revisions."],
                [Target, "Decision-first UX", "The interface is built to reduce ambiguity and drive action quickly."],
              ].map(([Icon, title, text], idx) => (
                <div key={idx} className="rounded-2xl border border-white/10 bg-white/4 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-white/8 p-2"><Icon className="h-4 w-4" /></div>
                    <div>
                      <p className="font-medium text-white">{title}</p>
                      <p className="mt-1 text-sm text-emerald-50/68">{text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </ShellCard>
      </div>

      <ShellCard>
        <CardContent className="p-8 md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <SectionHeading
                eyebrow="Experience"
                title="Want to see the actual product flow?"
                description="Open the demo dashboard to move through the intake, scoring, recommendation, and manufacturer-match experience."
              />
            </div>
            <Button className="rounded-2xl bg-white text-[#052814] hover:bg-emerald-50" onClick={() => setCurrentPage("dashboard")}>
              Open dashboard
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </ShellCard>
    </div>
  );
}

function PricingPage({ setCurrentPage }) {
  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Pricing"
        title="Simple pricing that expands with customer usage"
        description="The pricing structure keeps entry friction low, supports daily workflow adoption, and leaves room for team-wide expansion."
        align="center"
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {[
          {
            name: "Starter",
            price: "$99",
            period: "/seat/mo",
            description: "Best for early teams validating a few designs each month.",
            features: ["5 design analyses / month", "Readiness scoring", "Issue detection", "Manufacturer shortlist"],
            highlight: false,
          },
          {
            name: "Professional",
            price: "$299",
            period: "/seat/mo",
            description: "For teams making PCB-EZ part of their repeat workflow.",
            features: ["Unlimited analyses", "Priority support", "Deeper issue reporting", "Team collaboration-ready"],
            highlight: true,
          },
          {
            name: "Enterprise",
            price: "$999",
            period: "/company/mo",
            description: "For multi-user teams with coordination and compliance complexity.",
            features: ["Unlimited seats", "Compliance workflows", "Custom onboarding", "Future integrations"],
            highlight: false,
          },
        ].map((plan) => (
          <ShellCard key={plan.name} className={plan.highlight ? "border-emerald-300/30 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(16,185,129,0.08))]" : ""}>
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">{plan.name}</h3>
                {plan.highlight ? <Badge className="rounded-full bg-white text-[#052814] hover:bg-white">Most likely MVP tier</Badge> : null}
              </div>
              <div className="mt-4 flex items-end gap-1">
                <span className="text-4xl font-semibold text-white">{plan.price}</span>
                <span className="pb-1 text-sm text-emerald-50/62">{plan.period}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-emerald-50/68">{plan.description}</p>
              <div className="mt-6 space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3 text-sm text-emerald-50/74">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-200" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              <Button className={`mt-8 w-full rounded-2xl ${plan.highlight ? "bg-white text-[#052814] hover:bg-emerald-50" : "border-white/10 bg-white/6 text-white hover:bg-white/10"}`} variant={plan.highlight ? "default" : "outline"} onClick={() => setCurrentPage("dashboard")}>
                Try the demo
              </Button>
            </CardContent>
          </ShellCard>
        ))}
      </div>

      <ShellCard>
        <CardContent className="p-8 md:p-10">
          <SectionHeading
            eyebrow="Business logic"
            title="Designed for bottom-up adoption"
            description="The product can enter through one engineer or one startup team, prove value quickly, and then expand across a company as volume and complexity increase."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {[
              ["35", "monthly downloads"],
              ["65%", "activation rate"],
              ["15%", "free-to-paid conversion"],
              ["92%", "gross margin target"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-black/10 p-5">
                <p className="text-3xl font-semibold text-white">{value}</p>
                <p className="mt-2 text-sm text-emerald-50/66">{label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </ShellCard>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="space-y-8">
      <ShellCard>
        <CardContent className="p-8 md:p-10">
          <SectionHeading
            eyebrow="About"
            title="A sharper operating layer for the PCB supply chain"
            description="PCB-EZ exists because too much of hardware scaling still depends on email chains, incomplete documentation, factory mismatch, and preventable production ambiguity."
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-4 text-sm leading-7 text-emerald-50/72">
              <p>
                The company vision is to become the standard pre-manufacturing validation layer for hardware teams.
                Instead of waiting for a manufacturer to point out problems after submission, PCB-EZ helps teams validate, fix,
                and route designs before costly friction starts.
              </p>
              <p>
                In the long term, the platform can become infrastructure for procurement, investor diligence, manufacturer benchmarking,
                and production-readiness monitoring. In the near term, the goal is a clean and valuable SaaS experience that solves a painful,
                specific workflow for early hardware teams.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [Users, "Target customer", "Venture-backed hardware teams and lean engineering groups"],
                [Layers3, "Pain point", "Prototype boards that are not truly ready for production"],
                [MapPinned, "Advantage", "Neutral matching across supplier constraints"],
                [Building2, "Vision", "Own the pre-manufacturing decision layer"],
              ].map(([Icon, title, text], idx) => (
                <div key={idx} className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="rounded-2xl border border-emerald-300/15 bg-emerald-300/10 p-3 text-emerald-100 w-fit">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-white">{title}</p>
                  <p className="mt-2 text-sm text-emerald-50/66">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </ShellCard>

      <ShellCard>
        <CardContent className="p-8 md:p-10">
          <SectionHeading
            eyebrow="Team"
            title="Founding team"
            description="This page gives the site a more real-company feel while keeping the prototype clean and lightweight."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {team.map((member) => (
              <div key={member.name} className="rounded-2xl border border-white/10 bg-white/4 p-5 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-300/15 bg-emerald-300/10 text-lg font-semibold text-white">
                  {member.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <p className="mt-4 font-medium text-white">{member.name}</p>
                <p className="mt-1 text-sm text-emerald-50/64">{member.role}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </ShellCard>
    </div>
  );
}

function DashboardPage() {
  const [form, setForm] = useState(initialState);
  const [submitted, setSubmitted] = useState(false);
  const results = useMemo(() => scoreProject(form), [form]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setFile = (key) => setForm((prev) => ({ ...prev, files: { ...prev.files, [key]: !prev.files[key] } }));

  return (
    <div className="space-y-8">
      <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <ShellCard className="border-emerald-300/10 bg-[linear-gradient(135deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))]">
          <CardContent className="p-8 md:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <Badge className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-emerald-50 hover:bg-emerald-300/10">
                Demo Dashboard
              </Badge>
              <Badge variant="secondary" className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-emerald-50/80">
                Interactive prototype
              </Badge>
            </div>

            <div className="mt-6 flex items-center gap-3 text-emerald-200/70">
              <CircuitBoard className="h-5 w-5" />
              <span className="text-sm">Validate. Fix. Match. Before manufacturing.</span>
            </div>

            <h1 className="mt-5 max-w-4xl text-4xl font-semibold tracking-[-0.04em] text-white md:text-5xl">
              The cleanest way to turn a PCB design into a production-ready decision.
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-7 text-emerald-50/72 md:text-lg">
              Upload your design package, generate a production readiness score, surface risk before factory handoff,
              and route your board to the best-fit manufacturer based on speed, cost, compliance, and capability.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={() => setSubmitted(true)} className="rounded-2xl border border-emerald-200/20 bg-white text-[#052814] shadow-lg shadow-emerald-950/30 hover:bg-emerald-50">
                Run readiness analysis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="rounded-2xl border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                onClick={() => {
                  setForm(initialState);
                  setSubmitted(false);
                }}
              >
                Reset demo
              </Button>
            </div>
          </CardContent>
        </ShellCard>

        <div className="grid gap-4">
          <Stat icon={BarChart3} label="Readiness score" value={`${results.score}/100`} hint={results.readiness} />
          <Stat icon={AlertTriangle} label="Open issues" value={results.issues.length} hint="Prioritized by severity" />
          <Stat icon={Factory} label="Top-fit manufacturers" value={results.manufacturers.length} hint="Shortlist generated" />
        </div>
      </motion.section>

      <Tabs defaultValue="intake" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 rounded-2xl border border-white/10 bg-white/5 p-1 backdrop-blur-xl">
          <TabsTrigger value="intake" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-[#052814]">1. Intake</TabsTrigger>
          <TabsTrigger value="analysis" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-[#052814]">2. Analysis</TabsTrigger>
          <TabsTrigger value="recommendations" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-[#052814]">3. Recommendations</TabsTrigger>
          <TabsTrigger value="routing" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-[#052814]">4. Match</TabsTrigger>
        </TabsList>

        <TabsContent value="intake">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <ShellCard>
              <CardHeader className="pb-2">
                <SectionHeading eyebrow="Project intake" title="Tell PCB-EZ what you are trying to build" description="The first experience should feel fast, clean, and confidence-building. This screen captures production intent, technical complexity, and key routing constraints." />
              </CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Company</Label>
                  <Input className="border-white/10 bg-white/8 text-white placeholder:text-emerald-50/35" value={form.company} onChange={(e) => setField("company", e.target.value)} placeholder="OrbitLabs" />
                </div>
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Product name</Label>
                  <Input className="border-white/10 bg-white/8 text-white placeholder:text-emerald-50/35" value={form.productName} onChange={(e) => setField("productName", e.target.value)} placeholder="Flight Controller Rev A" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-emerald-50/90">Project summary</Label>
                  <Textarea className="border-white/10 bg-white/8 text-white placeholder:text-emerald-50/35" value={form.projectSummary} onChange={(e) => setField("projectSummary", e.target.value)} placeholder="Describe the product, deployment environment, volume target, and any sourcing or compliance constraints." rows={4} />
                </div>
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Layer count</Label>
                  <Input className="border-white/10 bg-white/8 text-white" type="number" min="2" value={form.layerCount} onChange={(e) => setField("layerCount", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Annual production volume</Label>
                  <Input className="border-white/10 bg-white/8 text-white" type="number" min="1" value={form.annualVolume} onChange={(e) => setField("annualVolume", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Tolerance profile</Label>
                  <Select value={form.tolerance} onValueChange={(value) => setField("tolerance", value)}>
                    <SelectTrigger className="border-white/10 bg-white/8 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="tight">Tight / advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Compliance need</Label>
                  <Select value={form.compliance} onValueChange={(value) => setField("compliance", value)}>
                    <SelectTrigger className="border-white/10 bg-white/8 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="itar">ITAR / domestic-controlled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Geography preference</Label>
                  <Select value={form.geography} onValueChange={(value) => setField("geography", value)}>
                    <SelectTrigger className="border-white/10 bg-white/8 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="balanced">Balanced</SelectItem>
                      <SelectItem value="domestic">Prefer domestic</SelectItem>
                      <SelectItem value="global">Open to global</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-emerald-50/90">Primary priority</Label>
                  <Select value={form.budgetPriority} onValueChange={(value) => setField("budgetPriority", value)}>
                    <SelectTrigger className="border-white/10 bg-white/8 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="balanced">Balanced</SelectItem>
                      <SelectItem value="cost">Lowest cost</SelectItem>
                      <SelectItem value="speed">Fastest speed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </ShellCard>

            <ShellCard>
              <CardHeader className="pb-2">
                <SectionHeading eyebrow="Design package" title="Upload the files that determine manufacturability" description="The interface makes documentation quality visible because missing files create quoting delays, sourcing gaps, and prevent reliable factory matching." />
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(form.files).map(([key, checked]) => (
                  <button
                    key={key}
                    onClick={() => setFile(key)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${checked ? "border-emerald-300/25 bg-emerald-300/12 text-white" : "border-white/10 bg-white/5 text-white hover:bg-white/8"}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`rounded-xl p-2 ${checked ? "bg-emerald-100/15" : "bg-white/8"}`}>
                        <Upload className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium capitalize">{key}</p>
                        <p className={`text-sm ${checked ? "text-emerald-50/75" : "text-emerald-50/55"}`}>
                          {key === "gerbers" && "Fabrication output files"}
                          {key === "bom" && "Bill of materials with part data"}
                          {key === "assembly" && "Pick-and-place and assembly drawing"}
                          {key === "stackup" && "Layer, copper, and impedance definition"}
                        </p>
                      </div>
                    </div>
                    {checked ? <CheckCircle2 className="h-5 w-5" /> : <span className="text-sm text-emerald-50/55">Missing</span>}
                  </button>
                ))}

                <Alert className="rounded-2xl border-white/10 bg-white/5 text-white">
                  <FileText className="h-4 w-4" />
                  <AlertTitle>Why this matters</AlertTitle>
                  <AlertDescription className="text-emerald-50/72">
                    In the real product, this is where file parsing, rule checks, and missing-document detection would begin.
                    In the prototype, it visually proves that documentation completeness changes readiness and routing quality.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </ShellCard>
          </div>
        </TabsContent>

        <TabsContent value="analysis">
          <div className="grid gap-6 lg:grid-cols-[0.78fr_1.22fr]">
            <ShellCard>
              <CardHeader className="pb-2">
                <SectionHeading eyebrow="Readiness analysis" title="A single score with clear reasoning" description={submitted ? "The current score reflects the live inputs in this demo." : "Press the analysis button above to simulate the core product moment."} />
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm text-emerald-50/70">
                    <span>Production readiness</span>
                    <span className="font-medium text-white">{results.score}/100</span>
                  </div>
                  <Progress value={results.score} className="h-3 bg-white/10" />
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="rounded-full border border-emerald-300/20 bg-emerald-300/12 px-3 py-1 text-white hover:bg-emerald-300/12">{results.readiness}</Badge>
                  <span className="text-sm text-emerald-50/62">Generated from documentation completeness, complexity, volume, and compliance inputs.</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                    <div className="flex items-center gap-2 text-sm text-emerald-50/65"><Clock3 className="h-4 w-4" /> Quote friction risk</div>
                    <p className="mt-2 text-2xl font-semibold text-white">{results.issues.length >= 4 ? "High" : results.issues.length >= 2 ? "Moderate" : "Low"}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                    <div className="flex items-center gap-2 text-sm text-emerald-50/65"><DollarSign className="h-4 w-4" /> Cost overrun risk</div>
                    <p className="mt-2 text-2xl font-semibold text-white">{Number(form.layerCount) >= 12 || form.tolerance === "tight" ? "Elevated" : "Controlled"}</p>
                  </div>
                </div>
              </CardContent>
            </ShellCard>

            <ShellCard>
              <CardHeader className="pb-2">
                <SectionHeading eyebrow="Detected issues" title="Surface the blockers before they become production delays" description="This screen gives the user immediate clarity on what is missing, what is risky, and what needs to be corrected before requesting quotes." />
              </CardHeader>
              <CardContent className="space-y-4">
                {results.issues.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-emerald-300/20 bg-white/4 p-8 text-center">
                    <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-200" />
                    <p className="mt-3 text-lg font-medium text-white">No major issues detected</p>
                    <p className="text-sm text-emerald-50/68">This design package appears ready to move to manufacturer routing.</p>
                  </div>
                ) : (
                  results.issues.map((issue, i) => (
                    <div key={i} className="rounded-2xl border border-white/10 bg-white/4 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <div className="rounded-xl bg-white/8 p-2"><AlertTriangle className="h-4 w-4" /></div>
                          <div>
                            <p className="font-medium text-white">{issue.title}</p>
                            <p className="text-sm text-emerald-50/65">{issue.detail}</p>
                          </div>
                        </div>
                        <Badge variant={issue.severity === "High" ? "destructive" : "secondary"}>{issue.severity}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </ShellCard>
          </div>
        </TabsContent>

        <TabsContent value="recommendations">
          <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
            <ShellCard>
              <CardHeader className="pb-2">
                <SectionHeading eyebrow="Remediation roadmap" title="Actionable next steps, not just warnings" description="PCB-EZ should feel like a decision engine. Every issue needs a clear fix the team can act on immediately." />
              </CardHeader>
              <CardContent className="space-y-3">
                {results.recommendations.length ? results.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/4 p-4">
                    <div className="rounded-xl bg-white/8 p-2"><Wrench className="h-4 w-4" /></div>
                    <div>
                      <p className="font-medium text-white">Recommendation {i + 1}</p>
                      <p className="text-sm text-emerald-50/65">{rec}</p>
                    </div>
                  </div>
                )) : (
                  <div className="rounded-2xl border border-white/10 bg-white/4 p-6 text-sm text-emerald-50/70">No remediation needed. This design can proceed directly to manufacturer matching.</div>
                )}
              </CardContent>
            </ShellCard>

            <ShellCard>
              <CardHeader className="pb-2">
                <SectionHeading eyebrow="Why this prototype works" title="What the team can show and learn" description="This panel turns the demo into assignment-ready evidence by making the product decisions visible and defensible." />
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="flex items-center gap-2 text-sm text-emerald-50/65"><Cpu className="h-4 w-4" /> Product insight</div>
                  <p className="mt-2 font-medium text-white">Documentation completeness is a core feature.</p>
                  <p className="mt-2 text-sm text-emerald-50/65">The prototype makes it obvious that missing files immediately change readiness and route quality.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="flex items-center gap-2 text-sm text-emerald-50/65"><ShieldCheck className="h-4 w-4" /> Customer value</div>
                  <p className="mt-2 font-medium text-white">Users want confidence before requesting quotes.</p>
                  <p className="mt-2 text-sm text-emerald-50/65">The workflow removes ambiguity and replaces email back-and-forth with visible reasoning.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="flex items-center gap-2 text-sm text-emerald-50/65"><Target className="h-4 w-4" /> MVP scope</div>
                  <p className="mt-2 font-medium text-white">Keep the product narrow and strong.</p>
                  <p className="mt-2 text-sm text-emerald-50/65">File intake, readiness scoring, issue explanations, and factory matching are the must-have features for this stage.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/10 p-5">
                  <div className="flex items-center gap-2 text-sm text-emerald-50/65"><Sparkles className="h-4 w-4" /> Deferred features</div>
                  <p className="mt-2 font-medium text-white">Advanced systems can come later.</p>
                  <p className="mt-2 text-sm text-emerald-50/65">Predictive machine learning, ERP integrations, and live quote APIs should be future phases, not MVP blockers.</p>
                </div>
              </CardContent>
            </ShellCard>
          </div>
        </TabsContent>

        <TabsContent value="routing">
          <ShellCard>
            <CardHeader className="pb-2">
              <SectionHeading eyebrow="Manufacturer match" title="Recommend the best-fit factory, not just any factory" description="This final step aligns with the core promise of PCB-EZ: route a validated board to the manufacturer that best fits the user’s cost, speed, compliance, and complexity needs." />
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 lg:grid-cols-3">
                {results.manufacturers.map((m, i) => (
                  <Card key={m.name} className="rounded-[24px] border border-white/10 bg-white/4 shadow-none backdrop-blur-xl">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">#{i + 1} {m.name}</p>
                          <p className="text-sm text-emerald-50/60">{m.region}</p>
                        </div>
                        <Badge className="rounded-full border border-emerald-300/20 bg-emerald-300/12 text-white hover:bg-emerald-300/12">Match {m.matchScore}</Badge>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {m.certifications.map((cert) => <Badge key={cert} variant="secondary">{cert}</Badge>)}
                      </div>
                      <div className="mt-4 space-y-3 text-sm">
                        <div>
                          <p className="text-emerald-50/55">Strengths</p>
                          <p className="text-white">{m.strengths.join(" • ")}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="rounded-xl bg-black/12 p-3 text-center">
                            <p className="text-xs text-emerald-50/55">Speed</p>
                            <p className="font-semibold text-white">{m.speed}</p>
                          </div>
                          <div className="rounded-xl bg-black/12 p-3 text-center">
                            <p className="text-xs text-emerald-50/55">Cost</p>
                            <p className="font-semibold text-white">{m.cost}</p>
                          </div>
                          <div className="rounded-xl bg-black/12 p-3 text-center">
                            <p className="text-xs text-emerald-50/55">Compliance</p>
                            <p className="font-semibold text-white">{m.compliance}</p>
                          </div>
                        </div>
                      </div>
                      <Button className={`mt-5 w-full rounded-2xl ${i === 0 ? "bg-white text-[#052814] hover:bg-emerald-50" : "border-white/10 bg-white/6 text-white hover:bg-white/10"}`} variant={i === 0 ? "default" : "outline"}>
                        Request quote package
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </ShellCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function PcbEzWebsite() {
  const [currentPage, setCurrentPage] = useState("home");

  return (
    <SiteChrome currentPage={currentPage} setCurrentPage={setCurrentPage}>
      {currentPage === "home" && <HomePage setCurrentPage={setCurrentPage} />}
      {currentPage === "product" && <ProductPage setCurrentPage={setCurrentPage} />}
      {currentPage === "pricing" && <PricingPage setCurrentPage={setCurrentPage} />}
      {currentPage === "about" && <AboutPage />}
      {currentPage === "dashboard" && <DashboardPage />}
    </SiteChrome>
  );
}
