import { motion } from "framer-motion";
import { ArrowUpRight, Github, Layers3 } from "lucide-react";
import ProjectImage from "./ProjectImage";

const actionBtn =
  "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-teal-600/40 hover:bg-[#F0FDFA] hover:text-[#0F766E] transition-colors";

interface SupportingProject {
  title: string;
  label: string;
  summary: string;
  result: string;
  tech: string[];
  source: string;
  live: string | null;
  hasDetails?: boolean;
  hasScreens?: boolean;
}

const projects: SupportingProject[] = [
  {
    title: "Chiang Mai Tri-Node PM2.5",
    label: "Hackathon prototype · Geospatial analysis",
    summary:
      "Explores air-quality risk across Chiang Mai City, Doi Suthep and Mae Rim using fire hotspots, weather, maps and AI guidance.",
    result:
      "A separate exploratory prototype from my MFU senior project, with zone-based views and a what-if advisory workflow.",
    tech: ["Python", "XGBoost", "NASA FIRMS", "Streamlit / Gemini"],
    source: "https://github.com/pt22-mfu/chiangmai-trinode-pm25",
    live: "https://chiangmai-trinode-zone-pm25-prediction.streamlit.app/",
    hasDetails: true,
  },
  {
    title: "Clinical Scenario & AI Feedback",
    label: "MLii work · UI prototype and system design",
    summary:
      "A nursing-learning prototype designed around 12 patient scenarios across 6 body systems, with a planned hybrid rule-based and LLM feedback approach.",
    result:
      "Completed the requirements, UI prototype and system architecture. Full backend integration remains pending.",
    tech: [
      "Next.js / TypeScript",
      "Tailwind CSS",
      "PostgreSQL / Supabase",
      "Gemini",
    ],
    source: "https://github.com/pt22-mfu/nursing-clinical-scenario-ai-feedback",
    live: null,
    hasScreens: true,
  },
];

export default function SupportingProjects({
  onShowTriNode,
}: {
  onShowTriNode: () => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {projects.map((project, idx) => (
        <motion.div
          key={project.title}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: "easeOut", delay: idx * 0.08 }}
          className="h-full"
        >
          <article className="h-full flex flex-col rounded-xl border border-slate-200 bg-white p-6 hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
            <p className="case-eyebrow mb-3">{project.label}</p>
            <h4 className="text-xl font-bold leading-snug text-slate-900 mb-3">
              {project.title}
            </h4>
            <p className="text-slate-600 text-base leading-relaxed">
              {project.summary}
            </p>
            <p className="mt-4 text-sm text-slate-600 leading-relaxed border-l-2 border-[#0D9488]/50 pl-3.5">
              {project.result}
            </p>
            <div className="flex flex-wrap gap-2 my-5">
              {project.tech.map(tech => (
                <span className="case-tag" key={tech}>
                  {tech}
                </span>
              ))}
            </div>
            {project.hasScreens && (
              <details className="mb-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <summary className="cursor-pointer text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]">
                  View prototype screens
                </summary>
                <div className="space-y-3 mt-3">
                  {[
                    "Clinical scenario interface",
                    "Patient assessment",
                    "AI feedback interface",
                  ].map((title, i) => (
                    <ProjectImage
                      key={title}
                      title={title}
                      src={`${import.meta.env.BASE_URL}screenshot${i + 1}.png`}
                      alt={`${title} in the nursing UI prototype`}
                    />
                  ))}
                </div>
              </details>
            )}
            <div className="flex flex-wrap gap-2.5 mt-auto pt-1">
              {project.live && (
                <a
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] px-3.5 py-2 text-sm font-semibold text-white transition-colors"
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live demo <ArrowUpRight size={15} />
                </a>
              )}
              <a
                className={actionBtn}
                href={project.source}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github size={15} /> GitHub
              </a>
              {project.hasDetails && (
                <button
                  type="button"
                  className={actionBtn}
                  onClick={onShowTriNode}
                >
                  <Layers3 size={15} /> Details
                </button>
              )}
            </div>
          </article>
        </motion.div>
      ))}
    </div>
  );
}
