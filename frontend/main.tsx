import React, { useEffect, useState as state } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  FileCheck2,
  Sun,
  Moon,
  ArrowRight,
  ArrowUpRight,
  ScanLine,
  UploadCloud,
  Check,
  ShieldCheck,
  FileText,
  Sparkles,
  LayoutDashboard,
  History,
  MessageSquareText,
  PenLine,
  Target,
  Mail,
  Mic,
  LogOut,
  X,
  Menu,
  UserRound,
  ChevronRight,
  Download,
  Trash2,
  CheckCircle2,
  CircleAlert,
  BriefcaseBusiness,
  LockKeyhole,
  ChartNoAxesCombined,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import "@fontsource-variable/inter";
import "./style.css";

const sample = {
  title: "Data Analyst",
  text: "Maya Patel\nmaya@example.com | +1 202 555 0143\n\nSummary\nData analyst focused on retail operations and reporting.\n\nSkills\nPython, SQL, Excel, Tableau, Pandas, Statistics\n\nExperience\nData Analyst Intern | Sample Retail | 2025\nBuilt SQL dashboards for store managers and analyzed 25000 transactions to identify seasonal patterns.\nAutomated weekly reporting with Python and reduced manual preparation by 30%.\nPresented sales insights to store managers using Tableau.\n\nProjects\nDesigned an Excel inventory tracker to compare demand across stores and identify products at risk of stockouts.\n\nEducation\nBSc Statistics, Example University, 2025",
  jd: "Data analyst with Python, SQL, Excel, Tableau, Power BI, statistics and communication skills. Build dashboards, analyze retail sales and automate reporting.",
};
const nav = [
  ["Resume analyzer", ScanLine],
  ["Dashboard", LayoutDashboard],
  ["Skill gaps", Target],
  ["Optimizer", PenLine],
  ["Career copilot", MessageSquareText],
  ["Cover letter", Mail],
  ["Interview prep", Mic],
  ["Saved reports", History],
  ["Profile", UserRound],
] as const;
const api = (import.meta.env.VITE_API_URL || "") + "/api/v1/";
let sup: any,
  token = sessionStorage.token || "";
async function call(path: string, data?: any, method?: string) {
  const file = data instanceof FormData;
  const res = await fetch(api + path, {
    method: method || (data ? "POST" : "GET"),
    headers: {
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(!file && data ? { "Content-Type": "application/json" } : {}),
    },
    body: file ? data : JSON.stringify(data),
  });
  if (!res.ok) {
    let e = await res.json().catch(() => ({}));
    throw Error(
      typeof e.detail === "string"
        ? e.detail
        : e.detail?.[0]?.msg || "Please check your input.",
    );
  }
  if (["docx", "generate-pdf"].includes(path)) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await res.blob());
    link.download = "ResumeIQ." + (path === "docx" ? "docx" : "pdf");
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    return;
  }
  return res.json();
}
const grade = (n: number) =>
  n >= 90
    ? "Excellent"
    : n >= 80
      ? "Very good"
      : n >= 70
        ? "Good"
        : n >= 60
          ? "Average"
          : "Needs improvement";
function Ring({ n }: { n: number }) {
  return (
    <div
      className="ring"
      style={{
        background: "conic-gradient(var(--accent) " + n + "%,var(--track) 0)",
      }}
    >
      <div>
        <strong>{n}</strong>
        <small>/ 100</small>
      </div>
    </div>
  );
}
function Brand() {
  return (
    <span className="brand">
      <i>
        <FileCheck2 />
      </i>
      ResumeIQ <b>AI</b>
    </span>
  );
}
function Artwork() {
  return (
    <div className="art" aria-label="Illustrative score preview">
      <div className="sheet">
        <div className="row">
          <i>
            <UserRound size={32} />
          </i>
          <div>
            <u />
            <u />
          </div>
        </div>
        {["Experience", "Education", "Skills"].map((x, i) => (
          <div key={x}>
            <h5>{x}</h5>
            {i === 2 ? (
              <div className="row">
                <em />
                <em />
                <em />
              </div>
            ) : (
              <>
                <u />
                <u />
                <u />
              </>
            )}
          </div>
        ))}
      </div>
      <div className="float score">
        <b>ATS score</b>
        <Ring n={86} />
        <small>
          <CheckCircle2 size={14} /> Very good
        </small>
      </div>
      <div className="float matched">
        <i>
          <Check size={19} />
        </i>
        <div>
          <b>Keywords matched</b>
          <div className="meter">
            <div style={{ width: "83%" }} />
          </div>
        </div>
        <b>15/18</b>
      </div>
      <Sparkles className="twinkle" size={34} />
    </div>
  );
}
function Landing({ go, sampleRun, login }) {
  return (
    <>
      <div className="hero wrap">
        <div>
          <span className="label">
            <Sparkles size={15} /> AI-powered resume checker
          </span>
          <h1>
            Get your resume
            <br />
            <b>past the ATS.</b>
          </h1>
          <p>
            See how your resume matches a job description, spot missing skills
            and get practical tips to improve it.
          </p>
          <div className="row actions">
            <button className="primary" onClick={go}>
              Check my resume <ArrowRight />
            </button>
            <button onClick={sampleRun}>
              <FileText />
              View sample report
            </button>
          </div>
          <div className="row trust">
            <ShieldCheck /> Free to use <span>·</span> No sign-up required
          </div>
        </div>
        <Artwork />
      </div>
      <div className="band">
        <div className="wrap" id="features">
          <center>
            <small>FEATURES</small>
            <h2>See what needs attention</h2>
          </center>
          <div className="grid3">
            {[
              [
                ScanLine,
                "ATS compatibility",
                "Check what a parser can read in your resume. Review contact details, headings and layout warnings.",
              ],
              [
                Target,
                "Job matching",
                "Compare the skills in your resume with the role and see which keywords are missing.",
              ],
              [
                Sparkles,
                "Resume coaching",
                "Turn feedback into clearer bullets, prepare interview answers and draft a cover letter.",
              ],
            ].map(([Icon, title, desc]: any) => (
              <article key={title}>
                <i>
                  <Icon />
                </i>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
      <section className="wrap split" id="how">
        <div>
          <small>HOW IT WORKS</small>
          <h2>From upload to action</h2>
          {[
            "Upload your resume or paste the text.",
            "Add a target job description for a match score.",
            "Review suggestions, edit and check again.",
          ].map((x, i) => (
            <p key={x}>
              <b>0{i + 1}　</b>
              {x}
            </p>
          ))}
        </div>
        <article id="pricing">
          <small>PRICING</small>
          <h2>Free</h2>
          <p>
            Unlimited local checks and PDF reports. Sign in to save results.
            Optional AI services require a configured provider.
          </p>
          <button onClick={login}>
            Create an account <ArrowUpRight />
          </button>
        </article>
      </section>
      <section className="wrap" id="faq">
        <h2>Frequently asked questions</h2>
        {[
          [
            "Is this the score employers see?",
            "Each employer uses different tools. This estimate highlights improvements and cannot predict shortlisting.",
          ],
          [
            "Where does my resume go?",
            "The server processes your upload in memory. Guests have no saved reports. Signed-in users can choose to save extracted text and delete it later. External AI is opt-in.",
          ],
          [
            "Which formats work?",
            "Upload a PDF, DOCX or UTF-8 text file up to 5 MB. For scans, paste the text if OCR is disabled.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <button className="primary" onClick={go}>
          Check my resume <ArrowRight />
        </button>
      </section>
      <footer>
        <Brand /> Optimize your resume. Unlock your career.
      </footer>
    </>
  );
}
function report(r) {
  return [
    "## " + (r.title || "Resume review"),
    r.contact.name + "  " + r.contact.email.join(" "),
    new Date(r.created * 1000).toLocaleDateString(),
    "## " +
      (r.jd.trim() ? "ATS estimate" : "Resume quality") +
      "    " +
      r.score +
      "/100  ·  " +
      grade(r.score),
    ...Object.keys(r.scores).map((k) => k + "    " + r.scores[k] + "/100"),
    ...(r.job == null
      ? []
      : [
          "",
          "Job match: " + r.job + "%",
          "Matched skills: " + r.matched.join(", "),
          "Missing skills: " + r.missing.join(", "),
          "Review terms: " + r.absent.join(", "),
        ]),
    "",
    "## Strengths",
    ...r.checks.filter((c) => c.passed).map((c) => "+ " + c.title),
    "",
    "## Improvement checklist",
    ...r.checks
      .filter((c) => !c.passed)
      .map((c) => c.level + " | " + c.title + " - " + c.fix),
    ...r.missing.map(
      (s, i) =>
        "Week " +
        (i + 1) +
        " - Practice " +
        s +
        " through a small project and document the result.",
    ),
    "",
    "Estimate only. Employers use different criteria.",
  ].join("\n");
}
function Result({ r, go, edit, run }) {
  const [passed, show] = state(false);
  const data = Object.keys(r.scores).map((k, i) => ({
    label: ["Content", "Format", "Readability", "Keywords", "Relevance"][i],
    v: r.scores[k],
  }));
  return (
    <>
      <div className="row spread">
        <h2>{r.title || "Resume review"}</h2>
        <div className="row">
          <button onClick={edit}>Edit inputs</button>
          <button onClick={() => print()}>Print</button>
          <button
            className="primary"
            onClick={() => run(() => call("generate-pdf", { body: report(r) }))}
          >
            <Download />
            PDF
          </button>
        </div>
      </div>
      <article className="summary">
        <center>
          <Ring n={r.score} />
          <h3>{grade(r.score)}</h3>
          {r.job == null ? "Resume quality" : "ATS estimate"}
        </center>
        <div>
          {Object.entries(r.scores).map(([k, n]: any) => (
            <div key={k}>
              <div className="row spread">
                <span>{k}</span>
                <b>{n}%</b>
              </div>
              <div className="meter">
                <div style={{ width: n + "%" }} />
              </div>
            </div>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={210}>
          <RadarChart data={data} outerRadius="58%">
            <PolarGrid />
            <PolarAngleAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "var(--muted)" }}
            />
            <Radar
              dataKey="v"
              fill="#635bfa"
              fillOpacity={0.3}
              stroke="#635bfa"
            />
          </RadarChart>
        </ResponsiveContainer>
      </article>
      <details>
        <summary>How this estimate works</summary>
        <p>
          Each category uses the share of checks passed or keywords found.
          Relative weights are{" "}
          {Object.entries(r.weights)
            .map(([k, v]) => k + " " + v)
            .join(", ")}
          . Job relevance uses 70% recognized skill coverage and 30% text
          similarity, or similarity alone if no required skills are recognized.
          Scores cannot predict employer decisions. Review the extracted text
          for errors.
        </p>
      </details>
      {r.job != null && (
        <article>
          <h3>Job match · {r.job}%</h3>
          <p>
            TF-IDF similarity {r.similarity}%{" "}
            {r.semantic != null && " · Semantic similarity " + r.semantic + "%"}
          </p>
          <Chips items={r.matched} title="Matched skills" />
          <Chips items={r.missing} title="Missing skills" warn />
          <Chips items={r.absent} title="Keywords to review" warn />
          <button onClick={() => go(2)}>
            Learning roadmap <ChevronRight />
          </button>
        </article>
      )}
      <article>
        <div className="row spread">
          <h3>Resume checks</h3>
          <button onClick={() => show(!passed)}>
            {passed ? "Issues only" : "Show all checks"}
          </button>
        </div>
        {!passed && r.checks.every((c) => c.passed) && (
          <p>All current checks passed.</p>
        )}
        {r.checks
          .filter((c) => passed || !c.passed)
          .map((c) => (
            <div className="check" key={c.title}>
              {c.passed ? (
                <CheckCircle2 color="#10b981" />
              ) : (
                <CircleAlert color="#e89520" />
              )}
              <div>
                <strong>{c.title}</strong> · {c.passed ? "Passed" : c.level}
                {!c.passed && <p>{c.fix}</p>}
              </div>
            </div>
          ))}
        <button className="primary" onClick={() => go(3)}>
          Improve wording <Sparkles />
        </button>
      </article>
      <details>
        <summary>Extracted profile and sections</summary>
        <p>{Object.values(r.contact).flat().join(" · ")}</p>
        <Chips items={Object.keys(r.skills)} title="Skills" />
        {Object.entries(r.sections).map(([k, v]: any) => (
          <div key={k}>
            <strong>{k}</strong>
            <p>{v.join(" ")}</p>
          </div>
        ))}
      </details>
    </>
  );
}
function Chips({ items, title, warn = false }) {
  return (
    <div className="chips">
      <strong>{title}</strong>
      <div>
        {items.length
          ? items.map((x) => (
              <span className={warn ? "warn" : ""} key={x}>
                {x}
              </span>
            ))
          : "None detected"}
      </div>
    </div>
  );
}
function Coach({ page, r, ai, run, apply, chat, setChat }) {
  const [q, Q] = state(""),
    [out, O] = state(""),
    [company, C] = state(""),
    [tone, T] = state("Professional"),
    [consent, A] = state(false),
    [line, L] = state(
      r.text.split("\n").sort((a, b) => b.length - a.length)[0],
    ),
    [manager, M] = state(""),
    [idx, I] = state(0),
    [category, B] = state("Technical"),
    [level, D] = state("Intermediate");
  const skill = Object.keys(r.skills)[0] || "your core skill",
    role = r.title || "this role";
  const questions = [
    category === "Technical"
      ? "How did you use " + skill + " and check the result?"
      : category === "Behavioral"
        ? "Tell me about a time you disagreed with a teammate."
        : category === "HR"
          ? "Why are you interested in " + role + "?"
          : category === "Scenario"
            ? "How would you handle a missed deadline?"
            : "Describe a challenge from a recent " +
              category.toLowerCase() +
              ".",
    "Walk me through a decision you made and its tradeoffs.",
    "What would you improve if you repeated that work?",
  ];
  const question = questions[idx % questions.length];
  const task = [
    "",
    "",
    "",
    "Rewrite only this resume line",
    "Answer a career question",
    "Write a " +
      tone +
      " cover letter for " +
      company +
      " addressed to " +
      (manager || "Hiring Manager"),
    "Evaluate this " +
      level +
      " " +
      category +
      " interview answer and provide a sample answer",
  ][page];
  const gaps = r.missing.join(", ");
  function generate() {
    run(async () => {
      let answer = "";
      if (consent && ai)
        answer = (
          await call("chat", {
            ...r,
            consent,
            task,
            question:
              page === 3
                ? line
                : page === 6
                  ? question + "\n" + q
                  : page === 4
                    ? [...chat.slice(-2).flat(), q].join("\n").slice(-5900)
                    : q,
          })
        ).answer;
      else if (page === 3)
        answer = line
          .replace(
            /^(\s*[-•]?\s*)(responsible for managing|helped with|worked on|responsible for|was responsible for)\s+/i,
            (_, a, b) =>
              a +
              (b.toLowerCase() === "responsible for managing"
                ? "Managed "
                : "Contributed to "),
          )
          .replace(/in order to/gi, "to")
          .replace(/utilized/gi, "used")
          .replace(/\s+/g, " ")
          .trim()
          .replace(/([^.!?])$/, "$1.");
      else if (page === 4)
        answer = /missing|gap|skill/i.test(q)
          ? gaps
            ? "Review these requirements: " +
              gaps +
              ". Add only those you can demonstrate."
            : "No missing skills detected. Check that the job description is specific."
          : /interview/i.test(q)
            ? questions.join("\n")
            : "Your score is " +
              r.score +
              "/100. " +
              (r.checks
                .filter((c) => !c.passed)
                .map((c) => c.fix)
                .join(" ") ||
                "All basic checks passed. Review your role-specific evidence.") +
              " " +
              (gaps ? "Skills to review: " + gaps : "");
      else if (page === 5)
        answer = [
          "Dear " + (manager || "Hiring Manager") + ",",
          (tone === "Friendly"
            ? "I’m excited to apply for "
            : tone === "Confident"
              ? "I’m ready to contribute in "
              : "I am applying for ") +
            role +
            (company ? " at " + company : "") +
            ".",
          "My background includes " +
            (Object.keys(r.skills).slice(0, 4).join(", ") ||
              "[relevant experience]") +
            ". " +
            line,
          tone === "Concise"
            ? "Thank you for your time."
            : "I would welcome the opportunity to discuss how my experience could support your team. Thank you for considering my application.",
          (tone === "Formal" ? "Yours sincerely," : "Best regards,") +
            "\n" +
            r.contact.name,
        ].join("\n\n");
      else
        answer =
          (q.split(/\s+/).length < 25
            ? "Give a specific example and explain your decision. "
            : "Keep the example focused on your own actions. ") +
          (/\d/.test(q)
            ? "Explain how you measured the result."
            : "Include a verified outcome if available.") +
          "\n\nExample structure: When [challenge] arose, I used [method] because [reason]. I verified [result] by [test].";
      if (page === 4) {
        setChat([...chat, [q, answer]]);
        Q("");
      } else O(answer);
    });
  }
  return (
    <article>
      <h2>{nav[page][0]}</h2>
      <p>
        {ai
          ? "Choose whether to use external AI."
          : "Local mode uses rules and templates. Configure Groq for personalized AI."}
      </p>
      {ai && (
        <label>
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => A(e.target.checked)}
          />{" "}
          Send resume and job excerpts, prompts and recent chat to Groq. Review
          personal details first.
        </label>
      )}
      {page === 3 && (
        <>
          <h4>Original line</h4>
          <select
            value={line}
            onChange={(e) => {
              L(e.target.value);
              O("");
            }}
          >
            {r.text
              .split("\n")
              .filter(Boolean)
              .map((x, i) => (
                <option key={i}>{x}</option>
              ))}
          </select>
          <p>{line}</p>
        </>
      )}
      {page === 4 && (
        <>
          {chat.map(([x, y], i) => (
            <div key={i}>
              <b>{x}</b>
              <p>{y}</p>
            </div>
          ))}
          <div className="row">
            {[
              "Which skills are missing?",
              "Why this score?",
              "Interview questions",
            ].map((x) => (
              <button key={x} onClick={() => Q(x)}>
                {x}
              </button>
            ))}
            <button onClick={() => setChat([])}>Clear chat</button>
          </div>
        </>
      )}
      {page === 5 && (
        <>
          <input placeholder="Company" onChange={(e) => C(e.target.value)} />
          <input
            placeholder="Hiring manager"
            onChange={(e) => M(e.target.value)}
          />
          <select onChange={(e) => T(e.target.value)}>
            {["Professional", "Friendly", "Formal", "Confident", "Concise"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </>
      )}
      {page === 6 && (
        <>
          <select onChange={(e) => B(e.target.value)}>
            {[
              "Technical",
              "Behavioral",
              "HR",
              "Project",
              "Scenario",
              "Internship",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select value={level} onChange={(e) => D(e.target.value)}>
            {["Beginner", "Intermediate", "Advanced"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <h3>{question}</h3>
        </>
      )}
      {[4, 6].includes(page) && (
        <textarea
          placeholder={page === 4 ? "Ask about your report" : "Your answer"}
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
      )}
      <div className="row">
        <button
          className="primary"
          disabled={[4, 6].includes(page) && !q.trim()}
          onClick={generate}
        >
          {out
            ? "Regenerate"
            : ["", "", "", "Rewrite", "Send", "Draft letter", "Review answer"][
                page
              ]}
        </button>
        {page === 6 && (
          <button
            onClick={() => {
              I(idx + 1);
              O("");
              Q("");
            }}
          >
            Next question
          </button>
        )}
      </div>
      {out && (
        <>
          <textarea
            style={{ height: page === 5 ? 350 : 160 }}
            value={out}
            onChange={(e) => O(e.target.value)}
          />
          <div className="row">
            <button
              onClick={() => run(() => navigator.clipboard.writeText(out))}
            >
              Copy
            </button>
            <button onClick={() => O("")}>Discard</button>
            {page === 3 && (
              <button onClick={() => apply(r.text.replace(line, () => out))}>
                Apply and review
              </button>
            )}
            {page === 5 &&
              ["generate-pdf", "docx"].map((x) => (
                <button
                  key={x}
                  onClick={() => run(() => call(x, { body: out }))}
                >
                  {x === "docx" ? "DOCX" : "PDF"}
                </button>
              ))}
          </div>
        </>
      )}
    </article>
  );
}
function App() {
  const [page, P] = state(-1),
    [dark, theme] = state(localStorage.theme === "dark"),
    [menu, U] = state(false),
    [busy, W] = state(false),
    [err, E] = state(""),
    [modal, V] = state(""),
    [user, H] = state(sessionStorage.email || ""),
    [config, K] = state<any>({}),
    [mail, M] = state(""),
    [pass, B] = state(""),
    [name, N] = state("");
  const [text, R] = state(""),
    [jd, J] = state(""),
    [title, T] = state(""),
    [flags, F] = state([]),
    [file, G] = state(""),
    [paste, Y] = state(false),
    [r, Z] = state<any>(null),
    [save, S] = state(false),
    [history, D] = state<any[]>([]),
    [search, Q] = state(""),
    [sort, O] = state("Latest"),
    [compare, C] = state<string[]>([]),
    [chat, A] = state([]),
    [date, L] = state("");
  async function run(fn) {
    W(true);
    E("");
    try {
      await fn();
    } catch (e: any) {
      E(e.message);
    } finally {
      W(false);
    }
  }
  function go(n) {
    P(n);
    U(false);
    E("");
    window.scrollTo(0, 0);
    if ([1, 7].includes(n) && token) run(async () => D(await call("history")));
    if (n === 8 && token) run(async () => N((await call("profile")).name));
  }
  function open(x) {
    Z(x);
    R(x.text);
    J(x.jd);
    T(x.title);
    F(x.flags);
    G("");
    Y(true);
    A([]);
    go(9);
  }
  useEffect(() => {
    run(async () => {
      const cfg = await call("health");
      K(cfg);
      if (cfg.url) {
        sup = createClient(cfg.url, cfg.key);
        sup.auth.onAuthStateChange((event, s) => {
          token = s?.access_token || "";
          H(s?.user.email || "");
          if (event === "PASSWORD_RECOVERY") V("Update password");
        });
      }
    });
  }, []);
  async function auth() {
    if (sup) {
      const a = { email: mail, password: pass };
      const { data, error } = await (modal === "Update password"
        ? sup.auth.updateUser({ password: pass })
        : modal === "Reset password"
          ? sup.auth.resetPasswordForEmail(mail)
          : modal === "Sign in"
            ? sup.auth.signInWithPassword(a)
            : sup.auth.signUp(a));
      if (error) throw error;
      if (!data?.session && modal !== "Update password") {
        V("");
        E("Check your email for a confirmation link.");
        return;
      }
    } else {
      let res = await call("auth", {
        email: mail,
        password: pass,
        signup: modal !== "Sign in",
      });
      sessionStorage.token = token = res.token;
      sessionStorage.email = res.email;
      H(res.email);
    }
    B("");
    V("");
    go(0);
  }
  function upload(f) {
    if (!f) return;
    run(async () => {
      if (f.size > 5242880) throw Error("Choose a file up to 5 MB.");
      let body = new FormData();
      body.append("file", f);
      let d = await call("upload-resume", body);
      R(d.text);
      F(d.flags);
      G(f.name);
      Y(true);
    });
  }
  const input = { text, jd, title, flags, save: !!user && save };
  const filtered = history
    .filter(
      (x) =>
        (x.title + " " + x.contact.name)
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (!date ||
          new Date(x.created * 1000).toLocaleDateString("sv-SE") === date),
    )
    .sort((a, b) =>
      sort === "Highest" ? b.score - a.score : b.created - a.created,
    );
  const selected = history.filter((x) => compare.includes(x.id));
  return (
    <div className={dark ? "app dark" : "app"}>
      <header>
        <div className="wrap row spread">
          <button className="plain" onClick={() => go(-1)}>
            <Brand />
          </button>
          {page === -1 && (
            <nav className={menu ? "visible" : ""}>
              {[
                ["Features", "features"],
                ["How it works", "how"],
                ["Pricing", "pricing"],
                ["FAQ", "faq"],
              ].map(([x, id]) => (
                <a key={id} href={"#" + id} onClick={() => U(false)}>
                  {x}
                </a>
              ))}
            </nav>
          )}
          <div className="row">
            <button
              aria-label="Change theme"
              className="plain"
              onClick={() => {
                localStorage.theme = dark ? "light" : "dark";
                theme(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="plain"
              onClick={() => (user ? go(8) : V("Sign in"))}
            >
              {user ? "Account" : "Sign in"}
            </button>
            {page === -1 && (
              <button className="primary start" onClick={() => go(0)}>
                Get started free <ArrowUpRight />
              </button>
            )}
            <button
              aria-label="Menu"
              className="mobile"
              onClick={() => U(!menu)}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      {page === -1 ? (
        <Landing
          go={() => go(0)}
          login={() => (user ? go(1) : V("Create account"))}
          sampleRun={() =>
            run(async () => open(await call("analyze-resume", sample)))
          }
        />
      ) : (
        <div className="workspace">
          <aside className={menu ? "visible" : ""}>
            {nav.map(([x, Icon], i) => (
              <button
                className={
                  page === i || (page === 9 && i === 0) ? "active" : ""
                }
                key={x}
                onClick={() => go(i)}
              >
                <Icon />
                {x}
              </button>
            ))}
            {r && (
              <button onClick={() => go(9)}>
                <FileCheck2 />
                Current report
              </button>
            )}
          </aside>
          <main>
            {page === 0 && (
              <>
                <small>RESUME ANALYZER</small>
                <h2>Check your resume</h2>
                <p>
                  Start with your resume. Add a job description for a tailored
                  match.
                </p>
                <div className="split">
                  <article>
                    <h3>
                      <FileText /> Your resume
                    </h3>
                    <label
                      className="drop"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        upload(e.dataTransfer.files[0]);
                      }}
                    >
                      <UploadCloud size={32} />
                      {file || "Drop a file or click to browse"}
                      <span>PDF, DOCX or TXT · up to 5 MB</span>
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={(e) => {
                          upload(e.target.files?.[0]);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {paste ? (
                      <>
                        <textarea
                          value={text}
                          maxLength={50000}
                          placeholder="Paste or correct your resume"
                          onChange={(e) => R(e.target.value)}
                        />
                        <div className="row">
                          <button
                            onClick={() => {
                              Y(false);
                              R("");
                              G("");
                              F([]);
                            }}
                          >
                            Clear
                          </button>
                          {r && (
                            <button
                              onClick={() => {
                                R(r.text);
                                F(r.flags);
                                G("");
                              }}
                            >
                              Restore last text
                            </button>
                          )}
                        </div>
                      </>
                    ) : (
                      <button onClick={() => Y(true)}>Paste resume text</button>
                    )}
                  </article>
                  <article>
                    <h3>
                      <BriefcaseBusiness /> Target job
                    </h3>
                    <input
                      value={title}
                      maxLength={120}
                      placeholder="Job title (optional)"
                      onChange={(e) => T(e.target.value)}
                    />
                    <textarea
                      style={{ height: 245 }}
                      value={jd}
                      maxLength={16000}
                      placeholder="Paste the job description here (optional)"
                      onChange={(e) => J(e.target.value)}
                    />
                  </article>
                </div>
                <div className="row spread">
                  <p>
                    {user ? (
                      <label>
                        <input
                          type="checkbox"
                          checked={save}
                          onChange={(e) => S(e.target.checked)}
                        />{" "}
                        Save report and resume text to my account
                      </label>
                    ) : (
                      "Guest mode · Your report won’t be saved."
                    )}
                  </p>
                  <button
                    className="primary"
                    disabled={!text.trim() || busy}
                    onClick={() =>
                      run(async () => open(await call("analyze-resume", input)))
                    }
                  >
                    Analyze resume <ArrowRight />
                  </button>
                </div>
              </>
            )}
            {page === 9 && r && (
              <Result r={r} go={go} edit={() => go(0)} run={run} />
            )}
            {page >= 2 && page <= 6 && !r && (
              <article>
                <h2>{nav[page][0]}</h2>
                <p>Analyze a resume to personalize this tool.</p>
                <button onClick={() => go(0)}>Start analysis</button>
              </article>
            )}
            {page === 2 && r && (
              <article>
                <h2>Skill gaps</h2>
                <Chips title="Matched" items={r.matched} />
                <Chips
                  title="Additional skills"
                  items={Object.keys(r.skills).filter(
                    (x) => !r.matched.includes(x),
                  )}
                />
                {!r.missing.length && (
                  <p>
                    {r.jd
                      ? "No missing skills detected."
                      : "Add job requirements for a roadmap."}
                  </p>
                )}
                {r.missing.map((x, i) => (
                  <div key={x} className="check">
                    <div>
                      <b>
                        Week {i + 1} · {x}
                      </b>{" "}
                      / {r.required[x]}
                      <p>
                        Study the fundamentals of {x}, complete a guided
                        exercise and demonstrate it in a small{" "}
                        {r.title || "portfolio"} project. Document your process
                        and result.
                      </p>
                      <a
                        href={
                          "https://www.google.com/search?q=" +
                          encodeURIComponent(x + " beginner tutorial exercises")
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        Find learning resources ↗
                      </a>
                    </div>
                  </div>
                ))}
              </article>
            )}
            {page >= 3 && page <= 6 && r && (
              <Coach
                key={page}
                page={page}
                r={r}
                ai={config.ai}
                run={run}
                apply={(s) => {
                  R(s);
                  go(0);
                }}
                chat={chat}
                setChat={A}
              />
            )}
            {[1, 7, 8].includes(page) && !user && (
              <article>
                <h2>{nav[page][0]}</h2>
                <button onClick={() => V("Sign in")}>
                  Sign in to continue
                </button>
              </article>
            )}
            {user && page === 8 && (
              <article>
                <h2>Profile</h2>
                <p>{user}</p>
                <input value={name} onChange={(e) => N(e.target.value)} />
                <div className="row">
                  <button
                    onClick={() =>
                      run(async () => {
                        await call(
                          "profile?name=" + encodeURIComponent(name),
                          null,
                          "PUT",
                        );
                        E("Profile saved.");
                      })
                    }
                  >
                    Save name
                  </button>
                  <button
                    onClick={() =>
                      run(async () => {
                        try {
                          if (sup) await sup.auth.signOut();
                          else await call("logout", {});
                        } finally {
                          sessionStorage.removeItem("email");
                          sessionStorage.removeItem("token");
                          location.reload();
                        }
                      })
                    }
                  >
                    <LogOut />
                    Sign out
                  </button>
                </div>
              </article>
            )}
            {user && [1, 7].includes(page) && (
              <>
                <h2>{nav[page][0]}</h2>
                {page === 1 && history.length > 0 && (
                  <>
                    <div className="grid3">
                      {[
                        ["Reports", history.length],
                        [
                          "Average score",
                          Math.round(
                            history.reduce((s, x) => s + x.score, 0) /
                              history.length,
                          ),
                        ],
                        [
                          "Best score",
                          Math.max(...history.map((x) => x.score)),
                        ],
                        [
                          "Last job match",
                          history.find((x) => x.job != null)?.job ?? "N/A",
                        ],
                        ["Latest gaps", history[0].missing.length],
                        [
                          "Score change",
                          history[0].score - history.at(-1).score,
                        ],
                      ].map(([k, v]) => (
                        <article key={k}>
                          {k}
                          <h2>{v}</h2>
                        </article>
                      ))}
                    </div>
                    <article>
                      <h3>Score history</h3>
                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={[...history].reverse()}>
                          <XAxis dataKey="title" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip />
                          <Line dataKey="score" stroke="#6556ef" />
                        </LineChart>
                      </ResponsiveContainer>
                    </article>
                  </>
                )}
                {!history.length ? (
                  <p>No saved reports yet. Enable saving before you analyze.</p>
                ) : (
                  <article>
                    <input
                      placeholder="Search by role or name"
                      value={search}
                      onChange={(e) => Q(e.target.value)}
                    />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => L(e.target.value)}
                    />
                    <select value={sort} onChange={(e) => O(e.target.value)}>
                      <option>Latest</option>
                      <option>Highest</option>
                    </select>
                    <p>Select two reports to compare.</p>
                    {selected.length === 2 && (
                      <div className="split">
                        {selected.map((x) => (
                          <article key={x.id}>
                            <h3>
                              {x.title || x.contact.name} · {x.score}
                            </h3>
                            {Object.keys(x.scores).map((k) => (
                              <p key={k}>
                                {k} {x.scores[k]}%
                              </p>
                            ))}
                          </article>
                        ))}
                      </div>
                    )}
                    {filtered.map((x) => (
                      <div key={x.id} className="row spread check">
                        <input
                          type="checkbox"
                          checked={compare.includes(x.id)}
                          onChange={(e) =>
                            C(
                              e.target.checked
                                ? [...compare.slice(-1), x.id]
                                : compare.filter((y) => y !== x.id),
                            )
                          }
                        />
                        <button onClick={() => open(x)}>
                          {x.title || x.contact.name} · {x.score}/100
                        </button>
                        {new Date(x.created * 1000).toLocaleDateString()}
                        <button
                          aria-label="Delete report"
                          onClick={() =>
                            confirm("Delete this saved report?") &&
                            run(async () => {
                              await call("history/" + x.id, null, "DELETE");
                              D(history.filter((y) => y !== x));
                            })
                          }
                        >
                          <Trash2 />
                        </button>
                      </div>
                    ))}
                  </article>
                )}
              </>
            )}
          </main>
        </div>
      )}
      {modal && (
        <div className="overlay">
          <article>
            <div className="row spread">
              <h2>{modal}</h2>
              <button
                aria-label="Close"
                onClick={() => {
                  V("");
                  B("");
                }}
              >
                <X />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run(auth);
              }}
            >
              {modal !== "Update password" && (
                <input
                  type="email"
                  placeholder="Email address"
                  required
                  value={mail}
                  onChange={(e) => M(e.target.value)}
                />
              )}
              {modal !== "Reset password" && (
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Password (8+ characters)"
                  value={pass}
                  onChange={(e) => B(e.target.value)}
                />
              )}
              <button className="primary">{modal}</button>
            </form>
            <button
              className="plain"
              onClick={() =>
                V(modal === "Sign in" ? "Create account" : "Sign in")
              }
            >
              {modal === "Sign in" ? "Create account" : "Sign in"}
            </button>
            {sup && (
              <>
                <button
                  onClick={() =>
                    sup.auth.signInWithOAuth({ provider: "google" })
                  }
                >
                  Google
                </button>
                <button onClick={() => V("Reset password")}>
                  Forgot password?
                </button>
              </>
            )}
          </article>
        </div>
      )}
      {busy && (
        <div className="overlay">
          <article>Working…</article>
        </div>
      )}
      {err && (
        <button className="toast" onClick={() => E("")}>
          {err}
          <X />
        </button>
      )}
    </div>
  );
}
createRoot(document.querySelector("#root")!).render(<App />);
