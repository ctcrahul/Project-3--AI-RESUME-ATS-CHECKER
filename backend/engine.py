import re, io, zipfile, os
from functools import lru_cache
import pymupdf as pdf
from docx import Document
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from fastapi import HTTPException


def parse(name, data):
    ext = name.lower().split(".")[-1]
    flags = []
    try:
        if ext == "pdf" and data.startswith(b"%PDF"):
            with pdf.open(stream=data, filetype="pdf") as doc:
                if doc.needs_pass or len(doc) > 15:
                    raise ValueError()
                lines = []
                for page in doc:
                    if page.get_images():
                        flags.append("Embedded images")
                    s = page.get_text(sort=True)
                    if len(s.strip()) < 25:
                        if (
                            os.getenv("OCR") == "1"
                            and max(page.rect.width, page.rect.height) < 1500
                        ):
                            s = page.get_text(
                                textpage=page.get_textpage_ocr(full=True, dpi=150)
                            )
                        else:
                            flags.append("Page with little readable text")
                    lines.append(s)
                raw = "\n".join(lines)
        elif ext == "docx":
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                if sum(i.file_size for i in z.infolist()) > 25000000:
                    raise ValueError()
            d = Document(io.BytesIO(data))
            if d.tables:
                flags.append("Tables")
            if d.inline_shapes:
                flags.append("Embedded graphics")
            raw = "\n".join(
                [p.text for p in d.paragraphs]
                + [" ".join(c.text for c in r.cells) for t in d.tables for r in t.rows]
            )
        elif (
            ext == "txt" and b"\0" not in data and not data.startswith((b"%PDF", b"PK"))
        ):
            raw = data.decode("utf-8-sig")
        else:
            raise ValueError()
    except Exception:
        raise HTTPException(
            422, "Use an unlocked PDF (up to 15 pages), DOCX or UTF-8 TXT file."
        )
    if len(raw.strip()) < 40:
        raise HTTPException(
            422, "Too little readable text. Try OCR or paste your resume."
        )
    if len(raw) > 50000:
        raise HTTPException(422, "Use a resume under 50,000 characters.")
    return dict(text=raw.strip(), flags=sorted(set(flags)))


groups = {
    "Languages": "Python|Java|JavaScript|TypeScript|C++|C#|Golang|Ruby|PHP|Kotlin|Scala|Swift|Rust|SQL|HTML|CSS|Bash",
    "Data & AI": "Machine Learning|Deep Learning|NLP|Computer Vision|Generative AI|LLM|RAG|Pandas|NumPy|Scikit-learn|TensorFlow|PyTorch|Keras|spaCy|OpenCV|Statistics|Data Analysis|Data Visualization|Excel|Tableau|Power BI|Spark|ETL|Hadoop",
    "Web": "React|Node.js|Vue|Angular|Django|FastAPI|Flask|Streamlit|Spring Boot|REST API|Next.js|Tailwind CSS",
    "Cloud & databases": "PostgreSQL|MySQL|MongoDB|Redis|SQLite|Oracle|AWS|Azure|GCP|Docker|Kubernetes|Terraform|Snowflake|BigQuery",
    "Tools": "Git|GitHub|Linux|CI/CD|Jira|Figma|Salesforce|SAP|Google Analytics|QuickBooks",
    "Business & people": "Communication|Teamwork|Leadership|Problem Solving|Project Management|Agile|Scrum|Sales|Accounting|Financial Modeling|Marketing|SEO|Customer Service|Recruitment|Budgeting",
}
aliases = {
    "machine learning": "ml",
    "natural language processing": "nlp",
    "js": "javascript",
    "react.js": "react",
    "reactjs": "react",
    "nodejs": "node.js",
    "sklearn": "scikit-learn",
    "postgres": "postgresql",
    "restful apis": "rest api",
    "rest apis": "rest api",
    "amazon web services": "aws",
    "google cloud": "gcp",
    "powerbi": "power bi",
    "llms": "llm",
    "problem-solving": "problem solving",
}


def has(x, s):
    return bool(re.search(r"(?<!\w)" + re.escape(x) + r"(?!\w)", s, re.I))


def norm(s):
    s = s.lower()
    for a, b in aliases.items():
        s = re.sub(r"(?<!\w)" + re.escape(a) + r"(?!\w)", b, s)
    return s


def skills(s):
    return {x: g for g, v in groups.items() for x in v.split("|") if has(norm(x), s)}


@lru_cache(1)
def encoder():
    from sentence_transformers import SentenceTransformer

    return SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")


email = r"[\w.+-]+@[\w.-]+\.\w{2,}"
phone = r"(?<!\d)\+?\d(?:[ ()-]*\d){9,14}(?!\d)"


def analyze(a):
    raw = a.text.strip()
    if len(raw) < 40 or len(set(raw.lower().split())) < 6:
        raise HTTPException(422, "Add more resume detail before analyzing.")
    r, j = norm(raw), norm(a.jd.strip())
    if j and len(j.split()) < 4:
        raise HTTPException(422, "Enter a longer job description or leave it blank.")
    known, needed = skills(r), skills(j)
    missing = [x for x in needed if x not in known]
    matched = [x for x in needed if x in known]
    lines = [x.strip() for x in raw.splitlines() if x.strip()]
    sections = {}
    for l in lines:
        if re.fullmatch(
            r"(?i)(?:(?:professional|technical|work|relevant|personal|soft|core|career|academic) )?(summary|profile|objective|education|skills|experience|projects?|internships?|certifications?|achievements?|languages?|awards|employment history|qualifications|competencies):?",
            l,
        ):
            sections[l] = []
        elif sections:
            sections[next(reversed(sections))].append(l)
    checks = []

    def check(cat, test, title, fix, level="Warning"):
        checks.append(
            dict(category=cat, passed=bool(test), title=title, fix=fix, level=level)
        )

    C, F, A = "Content quality", "Formatting", "ATS compatibility"
    check(
        C,
        re.search("experience|project|internship|employment", r),
        "Experience or projects",
        "Describe a project or role and what you contributed.",
        "Critical",
    )
    check(
        C,
        re.search(r"education|degree|b\.?tech|bachelor|master|diploma", r),
        "Education",
        "Include your qualification and institution.",
    )
    check(C, known, "Recognized skills", "Name specific tools you actually used.")
    check(
        C,
        re.search(
            r"\b(built|created|managed|led|developed|reduced|improved|implemented|designed|analyzed|delivered|automated|increased|trained|launched)\b",
            r,
        ),
        "Action verbs",
        "Start bullets with an action such as Built, Led or Analyzed.",
    )
    check(
        C,
        re.search(
            r"\d+(?:\.\d+)?\s*(?:%|users|records|customers|hours|transactions|projects|clients|requests|students|reports|days|seconds)",
            r,
        ),
        "Measurable results",
        "Add a verified number such as users served or time saved.",
    )
    check(
        C,
        len(r.split()) >= 80,
        "Supporting detail",
        "Expand short entries with specific responsibilities and results.",
        "Suggestion",
    )
    weak = re.findall(r"\b(?:responsible for|worked on|helped with|assisted with)\b", r)
    check(
        C,
        not weak,
        "Specific wording",
        "Replace vague phrases such as "
        + ", ".join(sorted(set(weak)))
        + " with an accurate action verb.",
        "Suggestion",
    )
    repeated = re.findall(r"\b([a-z]{2,})\s+\1\b", r)
    check(
        C,
        not repeated,
        "Repeated words",
        "Check adjacent repetitions of " + ", ".join(set(repeated))[:150] + ".",
    )
    stuffed = [
        x
        for x in known
        if len(re.findall(r"(?<!\w)" + re.escape(norm(x)) + r"(?!\w)", r))
        > max(5, len(r.split()) * 0.04)
    ]
    check(
        C,
        not stuffed,
        "Keyword frequency",
        "Review unusually frequent mentions of " + ", ".join(stuffed) + ".",
        "Suggestion",
    )
    typos = re.findall(
        r"\b(?:teh|recieve|experiance|mangement|succesfully|developement|resposible|acheived|prject|buisness)\b",
        r,
    )
    check(
        C, not typos, "Common typos", "Check spelling of " + ", ".join(set(typos)) + "."
    )
    check(
        F,
        len(sections) >= 2,
        "Standard headings",
        "Use standalone headings like Skills, Experience and Education.",
    )
    check(
        F,
        len(r.split()) <= 1000,
        "Concise length",
        "Trim less relevant details and repeats.",
        "Suggestion",
    )
    check(
        F,
        len(set(lines)) == len(lines),
        "Unique lines",
        "Remove any duplicated lines after checking the extracted text.",
    )
    check(
        F,
        max(map(lambda x: len(x.split()), lines)) < 85,
        "Scannable lines",
        "Split dense paragraphs into short bullets.",
    )
    check(
        A,
        re.search(email, r),
        "Email format",
        "Add a readable email address.",
        "Critical",
    )
    check(
        A,
        re.search(phone, r),
        "Phone format",
        "Check the phone number in the extracted text.",
    )
    check(
        A,
        not a.flags,
        "Document structure",
        "Review " + ", ".join(a.flags) + " and use a simple text layout.",
    )
    check(
        A,
        "�" not in raw and not re.search(r"[■◆★♦]{2,}", raw),
        "Readable characters",
        "Replace broken glyphs with plain text.",
    )
    scores = {}
    for cat in [C, F, A]:
        part = [c["passed"] for c in checks if c["category"] == cat]
        scores[cat] = round(100 * sum(part) / len(part))
    terms = []
    absent = []
    sim = semantic = job = None
    weights = {C: 20, F: 15, A: 10}
    if j:
        vec = TfidfVectorizer(
            stop_words="english", token_pattern=r"(?u)\b[a-z][\w]{1,}\b"
        )
        try:
            m = vec.fit_transform([j, r])
        except ValueError:
            raise HTTPException(422, "Enter meaningful job requirements.")
        sim = round(100 * cosine_similarity(m[0], m[1])[0, 0])
        terms = [
            vec.get_feature_names_out()[i]
            for i in m[0].toarray()[0].argsort()[::-1]
            if m[0, i]
            and vec.get_feature_names_out()[i]
            not in "years year looking team required preferred candidate job role work working experience skills ability strong knowledge".split()
        ][:30]
        if not terms:
            raise HTTPException(422, "Include specific job requirements.")
        absent = [t for t in terms if not has(t, r)]
        if os.getenv("SEMANTIC") == "1":
            v = encoder().encode([j, r])
            semantic = max(0, round(100 * cosine_similarity(v[:1], v[1:])[0, 0]))
        coverage = round(100 * len(matched) / len(needed)) if needed else None
        relevance = semantic if semantic is not None else sim
        job = round(0.7 * coverage + 0.3 * relevance) if needed else relevance
        scores.update(
            {
                "Keyword match": round(100 * (1 - len(absent) / len(terms))),
                "Skills & relevance": job,
            }
        )
        weights.update({"Keyword match": 30, "Skills & relevance": 25})
    score = round(
        sum(scores[k] * w for k, w in weights.items()) / sum(weights.values())
    )
    return dict(
        score=score,
        scores=scores,
        weights=weights,
        checks=checks,
        job=job,
        similarity=sim,
        semantic=semantic,
        terms=terms,
        absent=absent,
        matched=matched,
        missing=missing,
        skills=known,
        required=needed,
        sections=sections,
        contact=dict(
            name=lines[0][:80],
            email=re.findall(email, raw),
            phone=re.findall(phone, raw),
            links=re.findall(
                r"(?:https?://|www\.|linkedin\.com/|github\.com/)\S+", raw
            ),
        ),
    )
