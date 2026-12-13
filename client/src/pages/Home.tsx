import FeaturedProjects from "@/components/FeaturedProjects";
import SupportingProjects from "@/components/SupportingProjects";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  ChevronDown,
  Cpu,
  Database,
  Download,
  ExternalLink,
  Gauge,
  GitBranch,
  Github,
  Globe,
  GraduationCap,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import { FaJava, FaLinkedin } from "react-icons/fa";
import {
  SiApacheairflow,
  SiApachespark,
  SiDocker,
  SiGithub,
  SiGmail,
  SiGooglebigquery,
  SiGooglecloud,
  SiGooglegemini,
  SiLangchain,
  SiN8N,
  SiPandas,
  SiPostgresql,
  SiPython,
  SiPytorch,
  SiReact,
  SiRender,
  SiScikitlearn,
  SiSpringboot,
  SiStreamlit,
  SiTensorflow,
  SiTypescript,
} from "react-icons/si";

const NAV_ITEMS = [
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "about", label: "About" },
  { id: "credentials", label: "Credentials" },
  { id: "contact", label: "Contact" },
] as const;

interface TechItem {
  name: string;
  icon: ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>;
  color: string;
}

const TECH_ROWS: { category: string; items: TechItem[] }[] = [
  {
    category: "Programming",
    items: [
      { name: "Python", icon: SiPython, color: "#3776AB" },
      { name: "Java", icon: FaJava, color: "#ED8B00" },
      { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
      { name: "SQL", icon: Database, color: "#0D9488" },
    ],
  },
  {
    category: "Data & Databases",
    items: [
      { name: "PostgreSQL / Supabase", icon: SiPostgresql, color: "#4169E1" },
      { name: "BigQuery", icon: SiGooglebigquery, color: "#669DF6" },
      { name: "Apache Spark", icon: SiApachespark, color: "#E25A1C" },
      { name: "Pandas / NumPy", icon: SiPandas, color: "#150458" },
      { name: "ETL Pipelines", icon: GitBranch, color: "#0D9488" },
    ],
  },
  {
    category: "AI & Machine Learning",
    items: [
      { name: "TensorFlow", icon: SiTensorflow, color: "#FF6F00" },
      { name: "PyTorch", icon: SiPytorch, color: "#EE4C2C" },
      { name: "Scikit-learn", icon: SiScikitlearn, color: "#F7931E" },
      { name: "LightGBM / XGBoost", icon: Cpu, color: "#0D9488" },
      { name: "Google Gemini", icon: SiGooglegemini, color: "#8E75B2" },
      { name: "LangChain", icon: SiLangchain, color: "#1C3C3C" },
      { name: "RAG Systems", icon: BookOpen, color: "#0D9488" },
    ],
  },
  {
    category: "Web & Cloud",
    items: [
      { name: "React / Next.js", icon: SiReact, color: "#06B6D4" },
      { name: "Spring Boot / REST APIs", icon: SiSpringboot, color: "#6DB33F" },
      { name: "Streamlit", icon: SiStreamlit, color: "#FF4B4B" },
      { name: "Docker", icon: SiDocker, color: "#2496ED" },
      { name: "Google Cloud", icon: SiGooglecloud, color: "#4285F4" },
      { name: "Render", icon: SiRender, color: "#0F172A" },
      { name: "Git / GitHub", icon: SiGithub, color: "#181717" },
    ],
  },
  {
    category: "Tools & Automation",
    items: [
      { name: "n8n", icon: SiN8N, color: "#EA4B71" },
      { name: "Airflow", icon: SiApacheairflow, color: "#017CEE" },
      { name: "Power BI", icon: BarChart3, color: "#F2C811" },
      { name: "Tableau", icon: Gauge, color: "#E97627" },
    ],
  },
];

const CERTIFICATIONS = [
  {
    title: "IBM Data Engineering Professional Certificate",
    issuer: "IBM",
    logoFile: "ibm_official_logo.webp",
    date: "May 2026",
    link: "https://www.coursera.org/account/accomplishments/professional-cert/PEQB40RH0NUU",
    tags: ["Apache Spark", "Airflow", "Python"],
  },
  {
    title: "Google Data Analytics Professional Certificate",
    issuer: "Google",
    logoFile: "google_logo.png",
    date: "Mar 2026",
    link: "https://www.coursera.org/account/accomplishments/professional-cert/CT58UMUB0V4R",
    tags: ["BigQuery", "Tableau", "SQL"],
  },
  {
    title: "Google Cloud: Build Data Lakes and Data Warehouses",
    issuer: "Google Cloud",
    logoFile: "google-cloud-logo.webp",
    date: "Mar 2026",
    link: "https://www.coursera.org/account/accomplishments/verify/M8M3B0Y7QGVV",
    tags: ["Data Warehousing", "Cloud", "Architecture"],
  },
  {
    title: "SQL for Data Science",
    issuer: "UC Davis / Coursera",
    logoFile: "uc-davis-logo.png",
    date: "July 2025",
    link: "https://www.coursera.org/account/accomplishments/verify/KSRTIHE6BHO8",
    tags: ["SQL", "Database Design", "Queries"],
  },
];

const ACTIVITIES = [
  {
    date: "June 15, 2026",
    title: "UI Presentation & Stakeholder Review: AI-Integrated Nursing Project",
    imageFile: "activity-presentation.png",
    summary:
      "Presented the nursing UI prototype to two School of Nursing lecturers at MLii. We reviewed the learning workflow and gathered feedback on the interface and requirements, with senior lead P'First helping communicate the technical design.",
    takeaway:
      "Explain the workflow in the user's terms, listen to domain feedback, and use it to improve the design.",
  },
  {
    date: "April 18, 2026",
    title: "Volunteer Explainer: Vibe Coding & RAG",
    imageFile: "activity-workshop.jpg",
    summary:
      "During a Business Data Analytics guest session on Vibe Coding and RAG, I volunteered to solve a coding problem and explain the solution to the class. Asst. Prof. Nongnuch Ketui recognized my contribution with a souvenir.",
    takeaway:
      "A clear explanation helps others follow the logic and learn from the solution.",
  },
];

const LANGUAGES = [
  "Myanmar · Native",
  "English · Fluent",
  "Thai · Basic",
  "Japanese · Basic",
];

const SECTION_REVEAL = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: "easeOut" as const },
};

export default function Home() {
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>("experience");

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-section]")
    );

    const handleScroll = () => {
      const current = sections
        .filter(section => section.getBoundingClientRect().top <= 160)
        .at(-1);
      if (!current) {
        setActiveSection("experience");
        return;
      }
      setActiveSection(
        current.id === "activities" ? "credentials" : current.id
      );
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 overflow-x-clip">
      {/* Sticky Translucent Light Navbar */}
      <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1280px] mx-auto px-6 md:px-8 flex items-center justify-between py-3.5 gap-4">
          <a
            href="#home"
            aria-label="PT portfolio home"
            className="text-xl font-bold tracking-tight text-slate-900 shrink-0"
          >
            PT<span className="text-[#0D9488]">.</span>
          </a>

          <div
            className="flex items-center gap-1 overflow-x-auto no-scrollbar"
            aria-label="Portfolio sections"
          >
            {NAV_ITEMS.map(item => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#F0FDFA] text-[#0F766E] border border-[#CCFBF1]"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </div>
      </nav>

      {/* 1. Hero Section */}
      <section
        id="home"
        className="relative bg-white border-b border-slate-200/80 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="dot-matrix-hero absolute inset-0 pointer-events-none"
        />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-8 py-14 md:py-20 lg:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-center">
            {/* Left: Text Content */}
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0FDFA] border border-[#CCFBF1] w-fit max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#0D9488] shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-[#0F766E]">
                  Incoming Business Analyst Intern @ Sunline Technology ·
                  Graduating 2027
                </span>
              </div>

              <div>
                <h1 className="text-[44px] md:text-[52px] font-bold tracking-tight text-slate-900 leading-[1.1]">
                  Phyo Thant Kyaw
                </h1>
                <p className="mt-3.5 border-l-[3px] border-[#0D9488] pl-3.5 text-xl md:text-2xl font-semibold text-[#0F766E]">
                  Data, AI &amp; Technical Systems Engineering
                </p>
              </div>

              <p className="mt-6 text-base md:text-[17px] leading-relaxed text-slate-600 max-w-2xl">
                I bridge business requirements, data pipelines, and AI/software
                systems to build usable decision-support applications—from
                computer vision quality inspection to financial rule-review and
                GeoAI forecasting.
              </p>

              {/* Main Actions */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById("projects")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-7 py-3 text-sm sm:text-base font-semibold rounded-lg transition-colors shadow-xs"
                >
                  View Projects
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-slate-300 bg-white text-slate-800 hover:border-teal-600/50 hover:bg-[#F0FDFA] hover:text-[#0F766E] rounded-lg transition-colors font-semibold text-sm sm:text-base"
                    >
                      <Download size={17} className="text-[#0D9488]" />
                      Download CV
                      <ChevronDown size={16} className="text-slate-500" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    sideOffset={8}
                    className="w-64 max-w-[calc(100vw-2rem)] bg-white border-slate-200 shadow-lg p-2 rounded-xl"
                  >
                    <DropdownMenuLabel className="text-xs text-slate-500 font-medium px-3 pb-2">
                      Choose a version · PDF
                    </DropdownMenuLabel>
                    {[
                      ["Data & AI Engineer CV", "Data_AI_Eng_Pt_Resume.pdf"],
                      [
                        "Technical Business Analyst CV",
                        "Tech_BA_Pt_Resume.pdf",
                      ],
                    ].map(([label, file]) => (
                      <DropdownMenuItem
                        key={file}
                        asChild
                        className="cursor-pointer px-3 py-2.5 rounded-lg text-slate-700 focus:bg-[#F0FDFA] focus:text-[#0F766E]"
                      >
                        <a
                          href={`${import.meta.env.BASE_URL}${file}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={file}
                        >
                          <Download size={15} />
                          {label}
                        </a>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Colored Brand Social Links */}
              <div className="flex items-center gap-3 pt-2">
                <a
                  href="https://github.com/pt22-mfu"
                  aria-label="PT on GitHub"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:border-slate-300 hover:-translate-y-0.5 hover:shadow-sm transition-all"
                >
                  <SiGithub size={19} style={{ color: "#181717" }} />
                </a>
                <a
                  href="mailto:phyothantkyaw22.pku@gmail.com"
                  aria-label="Email PT"
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:border-slate-300 hover:-translate-y-0.5 hover:shadow-sm transition-all"
                >
                  <SiGmail size={19} style={{ color: "#EA4335" }} />
                </a>
                <a
                  href="https://www.linkedin.com/in/phyo-thant-kyaw-2816332a4/"
                  aria-label="PT on LinkedIn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center hover:border-slate-300 hover:-translate-y-0.5 hover:shadow-sm transition-all"
                >
                  <FaLinkedin size={19} style={{ color: "#0A66C2" }} />
                </a>
              </div>
            </div>

            {/* Right: Profile Image */}
            <div className="flex justify-center lg:justify-end">
              <div className="w-64 h-72 sm:w-72 sm:h-80 lg:w-80 lg:h-[360px] rounded-2xl border border-slate-200 bg-white p-2 shadow-md">
                <img
                  src={`${import.meta.env.BASE_URL}profile-photo.png`}
                  alt="Phyo Thant Kyaw"
                  width={896}
                  height={1170}
                  className="w-full h-full object-cover object-top rounded-xl bg-slate-100"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 2. Experience Section */}
      <section
        id="experience"
        data-section
        className="py-16 md:py-20 border-b border-slate-200/70"
      >
        <motion.div
          {...SECTION_REVEAL}
          viewport={{ once: true, amount: 0.12 }}
          className="max-w-[1280px] mx-auto px-6 md:px-8"
        >
          <div className="mb-10">
            <div className="accent-bar w-12 mb-3.5" />
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-tight text-slate-900">
              Experience
            </h2>
          </div>

          <div className="space-y-5">
            {/* 1. Sunline Technology */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: "easeOut", delay: 0 }}
            >
              <article className="bg-white rounded-xl border border-slate-200 p-6 md:p-7 hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={`${import.meta.env.BASE_URL}sunline-logo.png`}
                      alt="Sunline Technology (Thailand) Limited logo"
                      width={48}
                      height={48}
                      loading="lazy"
                      className="w-12 h-12 shrink-0 object-contain rounded-xl border border-slate-200 bg-white p-1.5"
                    />
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                        Business Analyst Intern (Incoming Co-op)
                      </h3>
                      <p className="text-sm font-semibold text-[#0D9488] mt-1">
                        Sunline Technology (Thailand) Limited
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#CCFBF1] text-[#0F766E] text-xs font-semibold w-fit shrink-0">
                    Jan 2027 – Apr 2027 · Bangkok
                  </span>
                </div>

                <ul className="space-y-2.5 text-slate-600 text-base leading-relaxed">
                  <li className="flex gap-3">
                    <span className="text-[#0D9488] font-bold">•</span>
                    <span>
                      Incoming 16-week Co-operative Education internship in
                      Enterprise Core Banking &amp; FinTech Solutions (supporting
                      major Thai commercial banking workflows).
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-[#0D9488] font-bold">•</span>
                    <span>
                      Focusing on business requirement analysis, functional
                      specifications, and technical system integration across
                      enterprise banking workflows.
                    </span>
                  </li>
                </ul>
              </article>
            </motion.div>

            {/* 2. Swipe 2 Study */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: "easeOut", delay: 0.07 }}
            >
              <article className="bg-white rounded-xl border border-slate-200 p-6 md:p-7 hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 shrink-0 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-[#0D9488]">
                      <Globe size={22} />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                        Freelance Technical Reviewer &amp; Developer
                      </h3>
                      <p className="text-sm font-semibold text-[#0D9488] mt-1">
                        <a
                          href="https://app.swipe2study.com"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          Swipe 2 Study (app.swipe2study.com)
                          <ExternalLink size={13} />
                        </a>
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold w-fit shrink-0">
                    2026 – Present
                  </span>
                </div>

                <ul className="space-y-2.5 text-slate-600 text-base leading-relaxed">
                  <li className="flex gap-3">
                    <span className="text-[#0D9488] font-bold">•</span>
                    <span>
                      Technical reviewer, planner, and web developer for an
                      interactive language-learning platform (HSK1 / JLPT N5
                      readiness).
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-[#0D9488] font-bold">•</span>
                    <span>
                      Resolved cross-browser WebKit/Safari flashcard UI issues
                      and maintained deployment workflows across Vercel,
                      Supabase, and GitHub Actions.
                    </span>
                  </li>
                </ul>
              </article>
            </motion.div>

            {/* 3. MLii */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: "easeOut", delay: 0.14 }}
            >
              <article className="bg-white rounded-xl border border-slate-200 p-6 md:p-7 hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={`${import.meta.env.BASE_URL}mfu-logo.png`}
                      alt="Mae Fah Luang University logo"
                      width={48}
                      height={48}
                      loading="lazy"
                      className="w-12 h-12 shrink-0 object-contain rounded-xl border border-slate-200 bg-white p-1"
                    />
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                        Work Assistant — Web &amp; AI Projects
                      </h3>
                      <p className="text-sm font-semibold text-[#0D9488] mt-1">
                        MFU Learning Innovation Institute (MLii)
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold w-fit shrink-0">
                    May 2026 – Jul 2026
                  </span>
                </div>

                <ul className="space-y-2.5 text-slate-600 text-base leading-relaxed">
                  <li className="flex gap-3">
                    <span className="text-[#0D9488] font-bold">•</span>
                    <span>
                      Designed a hybrid feedback approach for a nursing-learning
                      platform, combining rule-based checks with Gemini
                      explanations. Full backend integration remains pending.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-[#0D9488] font-bold">•</span>
                    <span>
                      Wrote the Software Requirements Specification and built a
                      working UI prototype with Next.js, TypeScript and Tailwind
                      CSS. Reviewed the interface and requirements with nursing
                      lecturers.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-[#0D9488] font-bold">•</span>
                    <span>
                      Designed the PostgreSQL/Supabase schema, access controls
                      and API structure; planned caching with Upstash Redis and
                      prepared documentation for the implementation.
                    </span>
                  </li>
                </ul>
              </article>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* 3. Selected Work & More Projects */}
      <section
        id="projects"
        data-section
        className="py-16 md:py-20 bg-white border-b border-slate-200/70"
      >
        <motion.div
          {...SECTION_REVEAL}
          viewport={{ once: true, amount: 0.08 }}
          className="max-w-[1280px] mx-auto px-6 md:px-8"
        >
          <div className="mb-10">
            <div className="accent-bar w-12 mb-3.5" />
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-tight text-slate-900">
              Selected Work
            </h2>
            <p className="text-base md:text-[17px] leading-relaxed text-slate-600 mt-2.5 max-w-2xl">
              Start with three deployed applications. Explore the problem,
              engineering decisions, and live systems.
            </p>
          </div>

          <FeaturedProjects onShowPm25={() => setSelectedProject("mfu-pm25")} />

          <h3 className="text-xl font-bold tracking-tight text-slate-900 mt-14 mb-5">
            More projects &amp; prototypes
          </h3>
          <SupportingProjects
            onShowTriNode={() => setSelectedProject("chiang-mai")}
          />
        </motion.div>
      </section>

      {/* 4. Compact Tech Stack Matrix with Brand Logos */}
      <section
        id="skills"
        data-section
        className="py-16 md:py-20 border-b border-slate-200/70"
      >
        <motion.div
          {...SECTION_REVEAL}
          viewport={{ once: true, amount: 0.15 }}
          className="max-w-[1280px] mx-auto px-6 md:px-8"
        >
          <div className="mb-8">
            <div className="accent-bar w-12 mb-3.5" />
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-tight text-slate-900">
              Tech Stack
            </h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 shadow-xs">
            {TECH_ROWS.map(row => (
              <div
                key={row.category}
                className="flex flex-col md:flex-row md:items-center gap-3 md:gap-8 px-6 py-4"
              >
                <div className="md:w-[200px] shrink-0 text-sm font-semibold text-slate-900">
                  {row.category}
                </div>
                <div className="flex flex-wrap gap-2">
                  {row.items.map(tech => {
                    const IconComponent = tech.icon;
                    return (
                      <span
                        key={tech.name}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:border-teal-300 hover:bg-white hover:shadow-sm transition-all"
                      >
                        <IconComponent
                          size={15}
                          style={{ color: tech.color }}
                        />
                        {tech.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 5. About Me & Academic Background */}
      <section
        id="about"
        data-section
        className="py-16 md:py-20 bg-white border-b border-slate-200/70"
      >
        <motion.div
          {...SECTION_REVEAL}
          viewport={{ once: true, amount: 0.08 }}
          className="max-w-[1280px] mx-auto px-6 md:px-8"
        >
          <div className="mb-10">
            <div className="accent-bar w-12 mb-3.5" />
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-tight text-slate-900">
              About Me &amp; Academic Background
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-stretch">
            {/* Left: Main Bio */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[#0D9488] mb-2">
                  Who I Am
                </h3>
                <p className="text-slate-600 text-base md:text-[17px] leading-relaxed">
                  I am a fourth-year Computer Engineering student at Mae Fah
                  Luang University with a GPAX of 3.84. My background combines
                  engineering coursework, practical web and AI delivery at MLii,
                  freelance product engineering, and deployed software and data
                  systems.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#0D9488] mb-2">
                  What I Build
                </h3>
                <p className="text-slate-600 text-base md:text-[17px] leading-relaxed">
                  I translate domain requirements into reliable data pipelines and
                  decision-support applications—spanning my two-stage Pump
                  Impeller QC computer vision station, the MFU PM2.5 GeoAI
                  forecasting platform with multilingual guidance, and the
                  Java-based RiskDesk transaction review system.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#0D9488] mb-2">
                  Current Focus
                </h3>
                <p className="text-slate-600 text-base md:text-[17px] leading-relaxed">
                  Joining Sunline Technology (Thailand) as a Business Analyst
                  Co-op Intern (Jan–Apr 2027) in core banking solutions, and
                  preparing for full-time 2027 graduation roles across Data, AI,
                  and Technical Systems Engineering.
                </p>
              </div>
            </div>

            {/* Right: Upgraded Quick Profile Card */}
            <aside className="bg-slate-50/80 border border-slate-200 border-t-2 border-t-[#0D9488] rounded-2xl p-6 sm:p-7 shadow-xs h-full flex flex-col justify-between">
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#0D9488] mb-5">
                  Quick Profile
                </p>

                <div className="divide-y divide-slate-200/80">
                  {/* Current Standing */}
                  <div className="flex items-start gap-3.5 pb-4">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <GraduationCap size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Current Standing
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                        4th Year · Computer Engineering
                      </p>
                    </div>
                  </div>

                  {/* Expected Graduation */}
                  <div className="flex items-start gap-3.5 py-4">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Expected Graduation
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                        2027 · Mae Fah Luang University
                      </p>
                    </div>
                  </div>

                  {/* Academic Performance */}
                  <div className="flex items-start gap-3.5 py-4">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <Award size={18} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Academic Performance
                        </p>
                        <span className="text-xs font-mono font-semibold text-[#0F766E]">
                          96%
                        </span>
                      </div>
                      <p className="text-sm sm:text-base font-bold text-[#0D9488] mt-0.5">
                        GPAX 3.84 / 4.00
                      </p>
                      <div
                        className="mt-2 h-2 w-full rounded-full bg-slate-200/80 overflow-hidden"
                        role="progressbar"
                        aria-valuenow={3.84}
                        aria-valuemin={0}
                        aria-valuemax={4}
                        aria-label="GPAX 3.84 out of 4.00"
                      >
                        <div
                          className="h-full rounded-full bg-[#0D9488]"
                          style={{ width: "96%" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-3.5 py-4">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Location
                      </p>
                      <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                        Chiang Rai → Bangkok (Jan 2027)
                      </p>
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="flex items-start gap-3.5 pt-4">
                    <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                      <Globe size={18} />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                        Languages
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {LANGUAGES.map(lang => (
                          <span
                            key={lang}
                            className="inline-block px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Academic Background */}
          <div className="mt-12 pt-10 border-t border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <GraduationCap size={20} className="text-[#0D9488]" />
              Education
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* MFU */}
              <div className="bg-white rounded-xl p-6 border border-slate-200 hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                <div className="flex items-start gap-4 mb-4">
                  <img
                    src={`${import.meta.env.BASE_URL}mfu-logo.png`}
                    alt="Mae Fah Luang University Logo"
                    width={52}
                    height={52}
                    loading="lazy"
                    className="w-13 h-13 object-contain shrink-0 rounded-lg border border-slate-200 p-1 bg-white"
                  />
                  <div>
                    <span className="inline-block text-xs font-semibold text-[#0F766E] bg-[#F0FDFA] border border-[#CCFBF1] px-2.5 py-0.5 rounded-full mb-1.5">
                      2023 – Expected 2027
                    </span>
                    <h4 className="text-lg font-bold text-slate-900 leading-snug">
                      Bachelor of Engineering – Computer Engineering
                    </h4>
                    <p className="text-slate-500 text-sm mt-0.5">
                      Mae Fah Luang University (MFU), Chiang Rai, Thailand
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-slate-600 border-t border-slate-100 pt-3">
                  <p>
                    <strong className="text-slate-900">Standing:</strong> 4th
                    Year Student ·{" "}
                    <strong className="text-[#0D9488]">GPAX: 3.84</strong>
                  </p>
                  <p>
                    <strong className="text-slate-900">Focus:</strong> Software
                    Development, Data Engineering &amp; AI
                  </p>
                </div>
              </div>

              {/* MTU */}
              <div className="bg-white rounded-xl p-6 border border-slate-200 hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
                <div className="flex items-start gap-4 mb-4">
                  <img
                    src="https://upload.wikimedia.org/wikipedia/en/1/11/Logo_of_MTU.png"
                    alt="Mandalay Technological University Logo"
                    width={52}
                    height={52}
                    loading="lazy"
                    className="w-13 h-13 object-contain shrink-0 rounded-lg border border-slate-200 p-1 bg-white"
                  />
                  <div>
                    <span className="inline-block text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full mb-1.5">
                      Dec 2016 – Sep 2019
                    </span>
                    <h4 className="text-lg font-bold text-slate-900 leading-snug">
                      Bachelor of Engineering – Electronics Engineering
                    </h4>
                    <p className="text-slate-500 text-sm mt-0.5">
                      Mandalay Technological University (MTU/MIT), Myanmar
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-slate-600 border-t border-slate-100 pt-3">
                  <p>
                    <strong className="text-slate-900">Status:</strong>{" "}
                    Completed up to 3rd Year ·{" "}
                    <strong className="text-slate-900">GPA: 3.04</strong>
                  </p>
                  <p>
                    Foundation in engineering principles, circuit design, and
                    technical problem-solving.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 6. Certifications Section */}
      <section
        id="credentials"
        data-section
        className="py-16 md:py-20 border-b border-slate-200/70"
      >
        <motion.div
          {...SECTION_REVEAL}
          viewport={{ once: true, amount: 0.15 }}
          className="max-w-[1280px] mx-auto px-6 md:px-8"
        >
          <div className="mb-10">
            <div className="accent-bar w-12 mb-3.5" />
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-tight text-slate-900">
              Certifications &amp; Credentials
            </h2>
            <p className="text-slate-600 text-base mt-2">
              Professional certifications in data engineering, cloud
              warehousing, analytics, and SQL.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CERTIFICATIONS.map((cert, idx) => (
              <motion.div
                key={cert.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  ease: "easeOut",
                  delay: idx * 0.07,
                }}
                className="h-full"
              >
                <a
                  href={cert.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group h-full bg-white rounded-xl border border-slate-200 p-5 hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex items-start gap-4"
                >
                  <div className="shrink-0 w-16 h-16 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-200 p-2">
                    <img
                      src={`${import.meta.env.BASE_URL}${cert.logoFile}`}
                      alt={cert.issuer}
                      loading="lazy"
                      className="w-full h-full object-contain"
                      onError={e => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <p className="text-[#0D9488] uppercase tracking-wider text-xs font-semibold">
                        {cert.issuer}
                      </p>
                      <span className="text-xs font-medium text-slate-500">
                        {cert.date}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-[#0D9488] transition-colors leading-snug mb-3">
                      {cert.title}
                    </h3>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {cert.tags.map(tag => (
                          <span
                            key={tag}
                            className="inline-block bg-[#F0FDFA] border border-[#CCFBF1] text-[#0F766E] rounded-full px-2.5 py-0.5 text-xs font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-[#0D9488] transition-colors">
                        Verify <ExternalLink size={13} />
                      </span>
                    </div>
                  </div>
                </a>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 7. Activities Section */}
      <section
        id="activities"
        data-section
        className="py-16 md:py-20 bg-white border-b border-slate-200/70"
      >
        <motion.div
          {...SECTION_REVEAL}
          viewport={{ once: true, amount: 0.15 }}
          className="max-w-[1280px] mx-auto px-6 md:px-8"
        >
          <div className="mb-10">
            <div className="accent-bar w-12 mb-3.5" />
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-tight text-slate-900">
              Activities &amp; Experiential Learning
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ACTIVITIES.map((activity, idx) => (
              <motion.div
                key={activity.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  ease: "easeOut",
                  delay: idx * 0.08,
                }}
                className="h-full"
              >
                <article className="h-full bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-teal-600/40 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col">
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                    <img
                      src={`${import.meta.env.BASE_URL}${activity.imageFile}`}
                      alt={activity.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-grow space-y-3">
                    <p className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0D9488]">
                      {activity.date}
                    </p>
                    <h3 className="text-xl font-bold text-slate-900 leading-snug">
                      {activity.title}
                    </h3>
                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {activity.summary}
                    </p>
                    <div className="mt-auto pt-4 border-t border-slate-100">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-1">
                        Key Takeaway
                      </p>
                      <p className="text-slate-600 text-sm">
                        {activity.takeaway}
                      </p>
                    </div>
                  </div>
                </article>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 8. Contact CTA & Minimal Footer */}
      <footer
        id="contact"
        data-section
        className="relative bg-white overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="dot-matrix-contact absolute inset-0 pointer-events-none"
        />

        <motion.div
          {...SECTION_REVEAL}
          viewport={{ once: true, amount: 0.15 }}
          className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-8 pt-16 md:pt-20 pb-10"
        >
          <div className="text-center max-w-2xl mx-auto space-y-5">
            <h2 className="text-[28px] md:text-[32px] font-bold tracking-tight text-slate-900">
              Let&apos;s build something{" "}
              <span className="text-[#0D9488]">data-driven</span>
            </h2>
            <p className="text-slate-600 text-base md:text-[17px] leading-relaxed">
              Open to connecting on Data Engineering, Applied AI, and Technical
              Business Analysis projects—and full-time opportunities following
              graduation in 2027.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 justify-center pt-3">
              <a
                href="mailto:phyothantkyaw22.pku@gmail.com"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg hover:-translate-y-0.5 hover:shadow-sm transition-all font-semibold text-sm sm:text-base shadow-xs"
              >
                <span className="w-6 h-6 rounded-md bg-white inline-flex items-center justify-center shrink-0">
                  <SiGmail size={14} style={{ color: "#EA4335" }} />
                </span>
                Email Me
              </a>
              <a
                href="https://github.com/pt22-mfu"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:-translate-y-0.5 hover:shadow-sm rounded-lg transition-all font-semibold text-sm sm:text-base"
              >
                <SiGithub size={18} style={{ color: "#181717" }} />
                GitHub Profile
              </a>
              <a
                href="https://www.linkedin.com/in/phyo-thant-kyaw-2816332a4/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:-translate-y-0.5 hover:shadow-sm rounded-lg transition-all font-semibold text-sm sm:text-base"
              >
                <FaLinkedin size={18} style={{ color: "#0A66C2" }} />
                LinkedIn
              </a>
            </div>
          </div>

          <div className="border-t border-slate-200 mt-14 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-500">
            <p>
              © {new Date().getFullYear()} Phyo Thant Kyaw. Built with React,
              TypeScript &amp; Tailwind CSS.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              <a
                href="#experience"
                className="hover:text-[#0D9488] transition-colors"
              >
                Experience
              </a>
              <a
                href="#projects"
                className="hover:text-[#0D9488] transition-colors"
              >
                Projects
              </a>
              <a
                href="#skills"
                className="hover:text-[#0D9488] transition-colors"
              >
                Skills
              </a>
              <a
                href="#about"
                className="hover:text-[#0D9488] transition-colors"
              >
                About
              </a>
              <a
                href="#credentials"
                className="hover:text-[#0D9488] transition-colors"
              >
                Credentials
              </a>
            </div>
          </div>
        </motion.div>
      </footer>

      {/* Project Details Modal */}
      {selectedProject && (
        <Dialog
          open
          onOpenChange={open => {
            if (!open) setSelectedProject(null);
          }}
        >
          <DialogContent
            aria-describedby={undefined}
            showCloseButton={false}
            className="bg-white rounded-2xl border border-slate-200 text-slate-900 sm:max-w-3xl max-h-[90vh] overflow-y-auto p-0 block shadow-xl"
          >
            <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-200 flex items-center justify-between p-5 sm:p-6">
              <DialogTitle className="text-xl sm:text-2xl font-bold text-slate-900">
                {selectedProject === "mfu-pm25"
                  ? "MFU PM2.5 GeoAI Warning System"
                  : "Chiang Mai Tri-Node Zone"}
              </DialogTitle>
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {selectedProject === "mfu-pm25" ? (
                <>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Overview
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      I led the technical development of this campus
                      decision-support prototype. It combines modeled PM2.5,
                      environmental context, maps and multilingual explanations.
                      The current value is a model estimate; future daily
                      outputs are scenario projections, not direct campus sensor
                      measurements.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Data Preparation &amp; Feature Engineering
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      Prepared historical PM2.5, weather and NASA FIRMS hotspot
                      data, aligning dates and feature definitions. Live inputs
                      are aggregated to daily weather with consistent wind units
                      and circular wind direction. Fire features summarize
                      nearby activity and distance-weighted pressure.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Controlled Model Evaluation
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      The controlled fire-feature comparison uses 1,820 daily
                      rows from 2018–2022: 1,455 training rows before 2022 and
                      365 test rows in 2022. LightGBM with fire features
                      achieved annual test R² = 0.8602 and RMSE = 4.7560 µg/m³.
                      During the 120-day burning-season test, RMSE decreased
                      from 7.3237 to 6.9878 µg/m³. These historical test results
                      do not validate every step of the five-day scenario
                      projection.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Generative AI Campus Advisory
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      Integrated Gemini to explain supplied model and
                      environmental context in English, Thai, Burmese or
                      Chinese. The LLM provides readable guidance; the machine
                      learning model produces the PM2.5 estimates. API
                      availability and incomplete inputs remain limitations.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Geospatial Visualization
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      Integrated the GISTDA Sphere API to render interactive
                      localized campus maps, prediction boundaries, and nearby
                      fire activity.
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-200">
                    <h3 className="text-base font-bold text-slate-900">
                      Tech Stack
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Python",
                        "LightGBM",
                        "XGBoost",
                        "Streamlit",
                        "NASA FIRMS",
                        "OpenWeatherMap",
                        "Air4Thai",
                        "GISTDA Sphere",
                        "Gemini AI",
                      ].map(tech => (
                        <span
                          key={tech}
                          className="inline-block px-3 py-1 bg-[#F0FDFA] border border-[#CCFBF1] rounded-full text-[#0F766E] text-xs font-semibold"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <a
                      href="https://mfu-pm25-geoai-warning-system.streamlit.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg transition-colors font-semibold text-sm flex-1"
                    >
                      <Sparkles size={17} />
                      Live Dashboard
                    </a>
                    <a
                      href="https://github.com/pt22-mfu/mfu-pm25-geoai-warning"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-slate-300 bg-white text-slate-700 hover:border-teal-600/40 hover:bg-[#F0FDFA] hover:text-[#0F766E] rounded-lg transition-colors font-semibold text-sm flex-1"
                    >
                      <Github size={17} />
                      GitHub Repo
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Overview
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      A hackathon prototype exploring how fire hotspots, weather
                      and wind relate to air-quality risk in three Chiang Mai
                      zones. It combines data views, maps and AI advisory
                      experiments; it is separate from my MFU project.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Tri-Node Spatial Architecture
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      Divided the target area into three distinct forecast zones
                      (Z1: City, Z2: Doi Suthep, Z3: Mae Rim).
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Spatial Threat Scoring
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      Engineered a dynamic threat scoring logic that assigns
                      higher weights to severe fire hotspots based on Fire
                      Radiative Power (FRP) and their physical proximity to the
                      Tri-Node zones.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Wind-Guided AI Predictions
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      Combined model outputs with wind and hotspot context to
                      explore differences between zones. These experimental
                      outputs are decision-support estimates, not validated
                      measurements of where pollution will travel.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-[#0D9488]">
                      Generative AI Mitigation Copilot
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      Built a what-if advisory workflow that turns supplied
                      environmental and model context into readable suggestions.
                      It demonstrates an AI-assisted analysis flow; decisions
                      require local expertise and supporting evidence.
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-200">
                    <h3 className="text-base font-bold text-slate-900">
                      Tech Stack
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Python",
                        "XGBoost",
                        "Streamlit",
                        "LangChain",
                        "Google Gemini",
                        "NASA FIRMS",
                        "GISTDA",
                      ].map(tech => (
                        <span
                          key={tech}
                          className="inline-block px-3 py-1 bg-[#F0FDFA] border border-[#CCFBF1] rounded-full text-[#0F766E] text-xs font-semibold"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <a
                      href="https://chiangmai-trinode-zone-pm25-prediction.streamlit.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg transition-colors font-semibold text-sm flex-1"
                    >
                      <Sparkles size={17} />
                      Live Dashboard
                    </a>
                    <a
                      href="https://github.com/pt22-mfu/chiangmai-trinode-pm25"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-slate-300 bg-white text-slate-700 hover:border-teal-600/40 hover:bg-[#F0FDFA] hover:text-[#0F766E] rounded-lg transition-colors font-semibold text-sm flex-1"
                    >
                      <Github size={17} />
                      GitHub Repo
                    </a>
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
