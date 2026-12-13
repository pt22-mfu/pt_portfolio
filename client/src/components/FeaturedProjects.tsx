import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Github,
  Layers3,
  LayoutGrid,
} from "lucide-react";
import { useRef, useState } from "react";
import ProjectImage from "./ProjectImage";

const primaryAction =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition-colors shadow-xs";

const secondaryAction =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-teal-600/40 hover:bg-[#F0FDFA] hover:text-[#0F766E] transition-colors";

const overlayPill =
  "bg-slate-900/85 hover:bg-slate-900 text-white backdrop-blur-sm border border-white/15 rounded-full px-3 py-1.5 text-xs font-semibold shadow-md inline-flex items-center gap-1 transition-colors";

const SHOWCASE_TABS = [
  { id: "impeller", label: "01 Impeller QC" },
  { id: "pm25", label: "02 PM2.5 GeoAI" },
  { id: "riskdesk", label: "03 RiskDesk" },
] as const;

export default function FeaturedProjects({
  onShowPm25,
}: {
  onShowPm25: () => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewAll, setViewAll] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handlePrev = () => {
    setActiveIndex(prev => (prev + 2) % 3);
  };

  const handleNext = () => {
    setActiveIndex(prev => (prev + 1) % 3);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (viewAll || !touchStart.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const renderImpellerCase = () => (
    <article
      key="project-impeller"
      id="project-impeller"
      className="featured-case"
    >
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        <div className="p-6 sm:p-8 space-y-5">
          <p className="case-eyebrow">
            01 / Computer Vision · Smart Factory QC
          </p>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Pump Impeller QC Inspector
          </h3>
          <p className="text-slate-600 text-base leading-relaxed">
            Two-stage MobileNetV2 quality-control station that gates
            out-of-domain photos before routing cast pump impellers into locked
            3-tier QC decisions (Pass, Manual Review, Hold), complete with
            Grad-CAM heatmaps, HITL operator disposition, on-demand Gemini
            summaries, 1-page printable QC ticket export, and n8n webhook
            automation.
          </p>

          <dl className="space-y-4 leading-relaxed text-[15px] sm:text-base">
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                The problem
              </dt>
              <dd className="text-slate-600">
                Single-stage vision classifiers silently score non-impeller
                photos and lack deterministic safety thresholds, explainability,
                or downstream shop-floor automation.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                What I built
              </dt>
              <dd className="text-slate-600">
                Modular two-stage inference pipeline (
                <code className="text-xs font-mono bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
                  @tf.function
                </code>{" "}
                compiled CPU inference at ~60–85 ms), Grad-CAM heatmap overlay,
                blind held-out testing harness, HITL operator disposition
                logging, printable HTML QC ticket export, and an importable n8n
                webhook connector.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                How it works
              </dt>
              <dd className="text-slate-600">
                Gate eligibility (Stage 1 OOD checker) → score casting defects
                (Stage 2 MobileNetV2) → route against locked validation cutoffs
                (0.50 / 0.76) → generate Grad-CAM / Gemini summary → record
                operator disposition &amp; dispatch n8n webhook.
              </dd>
            </div>
          </dl>

          <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]">
              Engineering decisions
            </summary>
            <div className="mt-3 space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">
                  Leakage-free locked thresholds:
                </strong>{" "}
                Locked Stage 1 (0.0049) and Stage 2 (0.50 / 0.76) thresholds on
                pHash-deduplicated splits (7,284 retained casting images across
                5,292 groups) to prevent leakage.
              </p>
              <p>
                <strong className="text-slate-900">
                  Compiled CPU inference:
                </strong>{" "}
                Replaced{" "}
                <code className="text-xs font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-800">
                  model.predict()
                </code>{" "}
                with compiled{" "}
                <code className="text-xs font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-800">
                  @tf.function
                </code>{" "}
                + lazy graph warmup, cutting CPU latency from ~8.7 s to ~60–85
                ms with &lt; 1e-5 numerical parity.
              </p>
              <p>
                <strong className="text-slate-900">
                  Strict LLM non-override:
                </strong>{" "}
                Gemini runs on-demand on structured scores only and never alters
                deterministic QC routes.
              </p>
            </div>
          </details>

          <div className="flex flex-wrap gap-2">
            {[
              "Python",
              "TensorFlow / MobileNetV2",
              "Grad-CAM",
              "Gemini",
              "n8n",
              "Streamlit",
            ].map(label => (
              <span className="case-tag" key={label}>
                {label}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              className={primaryAction}
              href="https://impeller-qc-review.streamlit.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Live demo <ArrowUpRight size={16} />
            </a>
            <a
              className={secondaryAction}
              href="https://github.com/pt22-mfu/impeller-qc-review"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={16} /> Source
            </a>
          </div>
        </div>

        <div className="case-evidence p-6 sm:p-8 flex flex-col justify-center gap-5">
          <p className="case-eyebrow">Smart Factory HMI &amp; XAI</p>
          <div className="relative">
            <ProjectImage
              src={`${import.meta.env.BASE_URL}impeller-qc-desktop.png`}
              alt="Pump Impeller QC Inspector Smart Factory HMI showing live telemetry KPIs, optical acquisition presets, three-stage QC pipeline, and n8n webhook automation"
              title="Pump Impeller QC Inspector — Smart Factory HMI"
              width={1920}
              height={1737}
              previewClassName="w-full aspect-[16/11] object-cover object-top"
            />
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              <a
                href="https://impeller-qc-review.streamlit.app/"
                target="_blank"
                rel="noopener noreferrer"
                className={overlayPill}
              >
                Live Demo <ArrowUpRight size={13} />
              </a>
              <a
                href="https://github.com/pt22-mfu/impeller-qc-review"
                target="_blank"
                rel="noopener noreferrer"
                className={overlayPill}
              >
                <Github size={13} /> Source
              </a>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-slate-900">Try the station:</strong>{" "}
            Upload a casting photo or select a held-out preset to inspect
            Grad-CAM heatmaps, operator disposition logging, printable QC
            tickets, and n8n dispatch.
          </p>

          <details className="rounded-xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]">
              Model results
            </summary>
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { label: "Held-out Accuracy", value: "99.14%" },
                  { label: "Defective F1", value: "99.25%" },
                  { label: "Escape Rate", value: "0.83%" },
                  { label: "Hold Precision", value: "99.83%" },
                  { label: "Workload Cut", value: "42.27%" },
                  { label: "OOD Rejection", value: "88.24%" },
                ].map(metric => (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                  >
                    <p className="text-[11px] font-medium text-slate-500">
                      {metric.label}
                    </p>
                    <p className="text-base font-bold text-[#0D9488]">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                <strong className="text-slate-900">
                  Held-out casting test (1,041 images):
                </strong>{" "}
                99.14% accuracy, 99.25% defective F1 (vs. 86.45% Logistic
                Regression baseline), 0.83% defect escape rate (target &lt;= 5%),
                99.83% Hold precision (target &gt;= 98%), and 42.27% modeled
                manual workload reduction.
              </p>
              <p className="text-sm text-slate-600 leading-relaxed border-t border-slate-200 pt-3">
                <strong className="text-slate-900">
                  Stage 1 OOD gatekeeper:
                </strong>{" "}
                100% supported acceptance (1,041/1,041) and 88.24% unsupported
                rejection (15/17).
              </p>
            </div>
          </details>
        </div>
      </div>
    </article>
  );

  const renderPm25Case = () => (
    <article key="project-pm25" id="project-pm25" className="featured-case">
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        <div className="p-6 sm:p-8 space-y-5">
          <p className="case-eyebrow">02 / Senior project · Technical lead</p>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            MFU PM2.5 GeoAI Warning
          </h3>
          <p className="text-slate-600 text-base leading-relaxed">
            Turns PM2.5, weather and fire data into campus air-quality
            estimates, maps and guidance that users can understand.
          </p>

          <dl className="space-y-4 leading-relaxed text-[15px] sm:text-base">
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                The problem
              </dt>
              <dd className="text-slate-600">
                A PM2.5 number alone does not explain local conditions or what a
                campus user can do.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                What I built
              </dt>
              <dd className="text-slate-600">
                As technical lead, I prepared the data, engineered features,
                evaluated models, and built the dashboard and multilingual AI
                advisory.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                How it works
              </dt>
              <dd className="text-slate-600">
                Align PM2.5, weather and fire data → estimate air quality with
                ML → show maps and explain the supplied results with an LLM.
              </dd>
            </div>
          </dl>

          <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]">
              Engineering decisions
            </summary>
            <div className="mt-3 space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">Consistent inputs:</strong>{" "}
                Daily weather aggregation, wind-unit conversion and circular
                wind direction keep live inputs aligned with the historical
                features.
              </p>
              <p>
                <strong className="text-slate-900">
                  Measured improvement:
                </strong>{" "}
                Compared weather-only and weather-plus-fire models using the
                same chronological split.
              </p>
              <p>
                <strong className="text-slate-900">
                  Separate responsibilities:
                </strong>{" "}
                ML estimates PM2.5; the LLM explains the supplied context.
                Future daily outputs are scenario projections.
              </p>
            </div>
          </details>

          <div className="flex flex-wrap gap-2">
            {[
              "Python",
              "LightGBM / XGBoost",
              "Streamlit",
              "NASA FIRMS",
              "Gemini",
            ].map(label => (
              <span className="case-tag" key={label}>
                {label}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              className={primaryAction}
              href="https://mfu-pm25-geoai-warning-system.streamlit.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Live dashboard <ArrowUpRight size={16} />
            </a>
            <a
              className={secondaryAction}
              href="https://github.com/pt22-mfu/mfu-pm25-geoai-warning"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={16} /> Source
            </a>
            <button
              type="button"
              className={secondaryAction}
              onClick={onShowPm25}
            >
              <Layers3 size={16} /> Method &amp; results
            </button>
          </div>
        </div>

        <div className="case-evidence p-6 sm:p-8 flex flex-col justify-center gap-5">
          <p className="case-eyebrow">Campus air quality at a glance</p>
          <div className="relative">
            <ProjectImage
              src={`${import.meta.env.BASE_URL}pm25-dashboard-overview.jpg`}
              alt="Prediction and Map tab showing the campus PM2.5 estimate, air-quality status and regional fire-monitoring cards"
              title="MFU PM2.5 dashboard — first tab"
              width={930}
              height={460}
              previewClassName="w-full aspect-[16/11] object-cover object-top"
            />
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              <a
                href="https://mfu-pm25-geoai-warning-system.streamlit.app/"
                target="_blank"
                rel="noopener noreferrer"
                className={overlayPill}
              >
                Live Demo <ArrowUpRight size={13} />
              </a>
              <a
                href="https://github.com/pt22-mfu/mfu-pm25-geoai-warning"
                target="_blank"
                rel="noopener noreferrer"
                className={overlayPill}
              >
                <Github size={13} /> Source
              </a>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Dashboard preview · captured 7 October 2026
          </p>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-slate-900">Try the dashboard:</strong>{" "}
            Explore the campus overview and map, then switch to AI Advisory for
            guidance in your preferred language.
          </p>

          <details className="rounded-xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]">
              Model results
            </summary>
            <div className="mt-4 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                Measured improvement
              </p>
              <h4 className="text-base font-semibold text-slate-900">
                Adding fire features reduced prediction error
              </h4>
              <div
                className="space-y-4"
                role="img"
                aria-label="LightGBM burning-season RMSE decreased from 7.3237 without fire features to 6.9878 with fire features; lower is better."
              >
                <div>
                  <div className="flex justify-between gap-3 text-sm text-slate-700 mb-2">
                    <span>Without fire features</span>
                    <strong className="text-slate-900">7.3237</strong>
                  </div>
                  <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-slate-400"
                      style={{ width: "91.55%" }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between gap-3 text-sm text-slate-700 mb-2">
                    <span>With fire features</span>
                    <strong className="text-[#0D9488]">6.9878</strong>
                  </div>
                  <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0D9488]"
                      style={{ width: "87.35%" }}
                    />
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600">
                LightGBM · RMSE in µg/m³ · January–April 2022 · 120 held-out
                days. Lower is better. Both bars use a zero baseline and the
                same scale.
              </p>
              <div className="border-t border-slate-200 pt-3 text-sm text-slate-600">
                Historical model evaluation supports this comparison. Future
                daily outputs are scenario projections; the current value is a
                model estimate.
              </div>
            </div>
          </details>
        </div>
      </div>
    </article>
  );

  const renderRiskDeskCase = () => (
    <article
      key="project-riskdesk"
      id="project-riskdesk"
      className="featured-case"
    >
      <div className="grid lg:grid-cols-[1.15fr_1fr]">
        <div className="p-6 sm:p-8 space-y-5">
          <p className="case-eyebrow">
            03 / FinTech &amp; Compliance · Deployed Demo
          </p>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            RiskDesk — Transaction Review
          </h3>
          <p className="text-slate-600 text-base leading-relaxed">
            Audit-ready banking compliance workspace that moves a reviewer from
            unusual transaction signals to linked supporting evidence, an AI
            explanation, and a separately persisted human disposition.
          </p>

          <dl className="space-y-4 leading-relaxed text-[15px] sm:text-base">
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                The problem
              </dt>
              <dd className="text-slate-600">
                A flagged banking transaction needs a deterministic rule reason,
                traceable evidence links, and an audit trail before a compliance
                reviewer can decide what to escalate.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                What I built
              </dt>
              <dd className="text-slate-600">
                Built the Java Spring Boot APIs, SQL persistence, deterministic
                rule engine, React interface, and Gemini explanation layer, then
                deployed the demo and wrote technical documentation.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0D9488] mb-0.5">
                How it works
              </dt>
              <dd className="text-slate-600">
                Load fictional transactions → evaluate compliance rules in Java →
                link findings to evidence rows → generate an AI explanation →
                save auditable reviewer notes.
              </dd>
            </div>
          </dl>

          <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]">
              Engineering decisions
            </summary>
            <div className="mt-3 space-y-3 text-sm text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900">Rules before AI:</strong>{" "}
                Java computes the findings and priority score deterministically.
                The LLM explains supplied evidence and plausible legitimate
                explanations; it never decides whether fraud occurred.
              </p>
              <p>
                <strong className="text-slate-900">
                  Auditability &amp; human review:
                </strong>{" "}
                Findings trace directly to the underlying transaction records,
                and reviewer disposition notes are persisted separately from the
                automated rule output.
              </p>
              <p>
                <strong className="text-slate-900">Deployed workflow:</strong>{" "}
                React and Spring Boot run together on Render, with PostgreSQL
                persistence through Supabase. The public demo uses synthetic
                data.
              </p>
            </div>
          </details>

          <div className="flex flex-wrap gap-2">
            {[
              "Java / Spring Boot",
              "React / TypeScript",
              "PostgreSQL / Supabase",
              "Gemini",
              "Docker / Render",
            ].map(label => (
              <span className="case-tag" key={label}>
                {label}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              className={primaryAction}
              href="https://transaction-risk-review.onrender.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Live demo <ArrowUpRight size={16} />
            </a>
            <a
              className={secondaryAction}
              href="https://github.com/pt22-mfu/transaction-risk-review"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={16} /> Source
            </a>
            <a
              className={secondaryAction}
              href="https://github.com/pt22-mfu/transaction-risk-review/blob/main/docs/RiskDesk_Technical_Documentation.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              <BookOpen size={16} /> Documentation
            </a>
          </div>
        </div>

        <div className="case-evidence p-6 sm:p-8 flex flex-col justify-center gap-5">
          <p className="case-eyebrow">Evidence before explanation</p>
          <div className="relative">
            <ProjectImage
              src={`${import.meta.env.BASE_URL}riskdesk-desktop.png`}
              title="RiskDesk transaction review workspace"
              alt="RiskDesk dashboard showing the account review queue, deterministic rule score, and transaction evidence summary"
              width={1440}
              height={1000}
              previewClassName="w-full aspect-[16/11] object-cover object-top"
            />
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              <a
                href="https://transaction-risk-review.onrender.com"
                target="_blank"
                rel="noopener noreferrer"
                className={overlayPill}
              >
                Live Demo <ArrowUpRight size={13} />
              </a>
              <a
                href="https://github.com/pt22-mfu/transaction-risk-review"
                target="_blank"
                rel="noopener noreferrer"
                className={overlayPill}
              >
                <Github size={13} /> Source
              </a>
            </div>
          </div>

          <div className="text-sm leading-relaxed text-slate-600">
            <strong className="text-slate-900">Try the workflow:</strong> Open a
            demo account, trace a triggered compliance rule to its supporting
            transactions, then inspect the AI explanation and reviewer notes.
          </div>
          <p className="text-sm text-slate-500">
            Synthetic data only. The score prioritizes review queue order, not
            fraud probability. Saving notes requires reviewer access; AI analysis
            depends on API availability.
          </p>
        </div>
      </div>
    </article>
  );

  const cases = [renderImpellerCase, renderPm25Case, renderRiskDeskCase];

  return (
    <div>
      {/* Showcase Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Featured projects"
        >
          {SHOWCASE_TABS.map((tab, idx) => {
            const isActive = !viewAll && activeIndex === idx;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setViewAll(false);
                  setActiveIndex(idx);
                }}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                  isActive
                    ? "bg-[#0D9488] text-white border-[#0D9488] shadow-xs"
                    : "bg-white text-slate-600 border-slate-200 hover:border-teal-600/40 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {!viewAll && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured project"
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-teal-600/40 hover:text-[#0D9488] transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="text-xs font-mono font-semibold text-slate-500 px-1.5">
                0{activeIndex + 1} / 03
              </span>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured project"
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-teal-600/40 hover:text-[#0D9488] transition-colors"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setViewAll(prev => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:border-teal-600/40 hover:text-[#0D9488] transition-colors"
          >
            <LayoutGrid size={15} />
            {viewAll ? "Carousel view" : "View all 3"}
          </button>
        </div>
      </div>

      {/* Case Studies */}
      {viewAll ? (
        <div className="space-y-8">{cases.map(renderFn => renderFn())}</div>
      ) : (
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="touch-pan-y"
        >
          {cases[activeIndex]?.()}

          <div className="flex items-center justify-between gap-4 mt-4 lg:hidden">
            <span className="text-xs text-slate-500">
              Swipe or tap tabs to browse
            </span>
            <div className="flex items-center gap-1.5">
              {SHOWCASE_TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-label={`Jump to ${tab.label}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    activeIndex === idx
                      ? "w-6 bg-[#0D9488]"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
