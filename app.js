const defaultJobs = [
  { id: 22, company: "Vercel Labs", logo: "V", color: "#0f172a", title: "Senior React & Next.js Developer", isNew: true, featured: true, posted: "Today", contract: "Full Time", location: "Remote", salary: "$125k - $155k", role: "Frontend", level: "Senior", languages: ["TypeScript", "JavaScript"], tools: ["React", "Next.js", "Tailwind"], desc: "Architect high-speed web applications using React Server Components, Next.js, and edge caching." },
  { id: 21, company: "Paystack", logo: "P", color: "#0284c7", title: "Backend Node.js Engineer", isNew: true, featured: true, posted: "Today", contract: "Full Time", location: "Nigeria / Remote", salary: "$75k - $105k", role: "Backend", level: "Midweight", languages: ["JavaScript", "TypeScript"], tools: ["Node.js", "PostgreSQL", "Redis"], desc: "Build resilient payment APIs and high-throughput webhook pipelines serving merchants across Africa." },
  { id: 20, company: "Stripe", logo: "S", color: "#4f46e5", title: "Frontend React UI Engineer", isNew: true, featured: true, posted: "1d ago", contract: "Full Time", location: "USA Only", salary: "$130k - $160k", role: "Frontend", level: "Senior", languages: ["TypeScript", "CSS"], tools: ["React", "GraphQL"], desc: "Design and ship accessible checkout components used by millions of internet businesses." },
  { id: 19, company: "Flutterwave", logo: "F", color: "#d97706", title: "Senior Backend Python Developer", isNew: true, featured: true, posted: "1d ago", contract: "Full Time", location: "Nigeria / Remote", salary: "$80k - $110k", role: "Backend", level: "Senior", languages: ["Python", "SQL"], tools: ["Django", "Docker", "AWS"], desc: "Scale distributed financial microservices and real-time settlement engines." },
  { id: 18, company: "Linear", logo: "L", color: "#334155", title: "React Frontend Product Engineer", isNew: true, featured: false, posted: "2d ago", contract: "Full Time", location: "Worldwide", salary: "$115k - $145k", role: "Frontend", level: "Midweight", languages: ["TypeScript", "HTML", "CSS"], tools: ["React", "MobX"], desc: "Craft ultra-responsive keyboard-first interfaces and real-time sync engines." },
  { id: 17, company: "Supabase", logo: "S", color: "#059669", title: "Backend Go & PostgreSQL Developer", isNew: true, featured: false, posted: "2d ago", contract: "Full Time", location: "Worldwide", salary: "$110k - $140k", role: "Backend", level: "Senior", languages: ["Go", "SQL"], tools: ["PostgreSQL", "Docker"], desc: "Maintain open-source database tooling, authentication servers, and real-time APIs." },
  { id: 16, company: "Figma", logo: "F", color: "#e11d48", title: "Frontend WebGL & React Engineer", isNew: true, featured: false, posted: "3d ago", contract: "Full Time", location: "USA Only", salary: "$135k - $165k", role: "Frontend", level: "Senior", languages: ["TypeScript", "C++"], tools: ["React"], desc: "Push browser rendering performance and build collaborative canvas tools." },
  { id: 15, company: "Moniepoint", logo: "M", color: "#1d4ed8", title: "React Native Mobile Developer", isNew: true, featured: false, posted: "3d ago", contract: "Full Time", location: "Nigeria / Remote", salary: "$65k - $90k", role: "Mobile", level: "Midweight", languages: ["TypeScript", "JavaScript"], tools: ["React", "React Native"], desc: "Develop fast, offline-capable banking apps for iOS and Android devices." },
  { id: 14, company: "Cloudflare", logo: "C", color: "#ea580c", title: "DevOps & Kubernetes Infrastructure Engineer", isNew: false, featured: false, posted: "4d ago", contract: "Full Time", location: "Worldwide", salary: "$120k - $150k", role: "DevOps", level: "Senior", languages: ["Go", "Python"], tools: ["Kubernetes", "Docker", "Terraform"], desc: "Automate global edge deployments and zero-downtime container orchestration." },
  { id: 13, company: "Shopify", logo: "S", color: "#16a34a", title: "Fullstack React & Ruby Engineer", isNew: false, featured: false, posted: "5d ago", contract: "Full Time", location: "Remote", salary: "$105k - $135k", role: "Fullstack", level: "Midweight", languages: ["Ruby", "TypeScript"], tools: ["React", "RoR", "GraphQL"], desc: "Build merchant storefront analytics and high-converting checkout extensions." },
  { id: 12, company: "Notion", logo: "N", color: "#1e293b", title: "UI/UX Product Designer", isNew: false, featured: false, posted: "5d ago", contract: "Full Time", location: "USA Only", salary: "$100k - $130k", role: "UI/UX", level: "Midweight", languages: ["HTML", "CSS"], tools: ["Figma", "Design Systems"], desc: "Design intuitive workspace blocks, mobile navigation patterns, and clean typography systems." },
  { id: 11, company: "Andela", logo: "A", color: "#0d9488", title: "Midweight React & Tailwind Developer", isNew: false, featured: false, posted: "6d ago", contract: "Contract", location: "Worldwide", salary: "$55/hr", role: "Frontend", level: "Midweight", languages: ["JavaScript", "TypeScript"], tools: ["React", "Tailwind"], desc: "Join global client squads building modern SaaS dashboards with React and Tailwind CSS." },
  { id: 10, company: "Photosnap", logo: "P", color: "#e67e22", title: "Senior Frontend Developer", isNew: false, featured: false, posted: "1w ago", contract: "Full Time", location: "USA Only", salary: "$90k - $120k", role: "Frontend", level: "Senior", languages: ["HTML", "CSS", "JavaScript"], tools: ["React"], desc: "Lead frontend team. Build fast, accessible UI with HTML, CSS, JS. Remote friendly." },
  { id: 9, company: "Manage", logo: "M", color: "#2c3a3a", title: "Fullstack Python & React Developer", isNew: false, featured: false, posted: "1w ago", contract: "Part Time", location: "Remote", salary: "$70k - $95k", role: "Fullstack", level: "Midweight", languages: ["Python", "JavaScript"], tools: ["React"], desc: "Build fullstack features with Python + React alongside our agile product team." },
  { id: 8, company: "Account", logo: "A", color: "#8e44ad", title: "Junior React Frontend Developer", isNew: false, featured: false, posted: "1w ago", contract: "Part Time", location: "USA Only", salary: "$55k - $70k", role: "Frontend", level: "Junior", languages: ["JavaScript"], tools: ["React", "Sass"], desc: "Great for beginners. Learn React + Sass in a real team with senior mentorship." },
  { id: 7, company: "FaceIt", logo: "F", color: "#ca8a04", title: "Junior Backend API Developer", isNew: false, featured: false, posted: "2w ago", contract: "Full Time", location: "UK Only", salary: "£42k - £55k", role: "Backend", level: "Junior", languages: ["Ruby", "SQL"], tools: ["RoR", "PostgreSQL"], desc: "Backend role with Ruby on Rails. Learn REST API design and database indexing." },
  { id: 6, company: "Insure", logo: "I", color: "#34495e", title: "Junior Vue & Frontend Developer", isNew: false, featured: false, posted: "2w ago", contract: "Full Time", location: "USA Only", salary: "$60k - $75k", role: "Frontend", level: "Junior", languages: ["JavaScript", "CSS"], tools: ["Vue", "Sass"], desc: "Build responsive customer portals with Vue.js and modern CSS." },
  { id: 5, company: "Eyecam Co.", logo: "E", color: "#d35400", title: "Full Stack Django Engineer", isNew: false, featured: false, posted: "2w ago", contract: "Full Time", location: "Worldwide", salary: "$80k - $105k", role: "Fullstack", level: "Midweight", languages: ["JavaScript", "Python"], tools: ["Django", "Docker"], desc: "Fullstack development with Django + JS for smart camera cloud software." },
  { id: 4, company: "Kuda Tech", logo: "K", color: "#7e22ce", title: "Backend Java & Spring Boot Engineer", isNew: false, featured: false, posted: "3w ago", contract: "Full Time", location: "UK Only", salary: "£65k - £85k", role: "Backend", level: "Midweight", languages: ["Java", "SQL"], tools: ["Spring Boot", "AWS"], desc: "Build core banking ledger services and secure microservice integrations." },
  { id: 3, company: "Loop Studios", logo: "L", color: "#2563eb", title: "Junior Flutter Mobile Developer", isNew: false, featured: false, posted: "3w ago", contract: "Full Time", location: "Worldwide", salary: "$55k - $72k", role: "Mobile", level: "Junior", languages: ["Dart"], tools: ["Flutter", "Firebase"], desc: "Create smooth cross-platform mobile apps with Flutter and Firebase." },
  { id: 2, company: "Shortly", logo: "S", color: "#1abc9c", title: "Junior Frontend HTML/JS Developer", isNew: false, featured: false, posted: "3w ago", contract: "Full Time", location: "Worldwide", salary: "$50k - $68k", role: "Frontend", level: "Junior", languages: ["HTML", "JavaScript"], tools: ["Sass"], desc: "Junior dev role, worldwide remote. Build clean landing pages with HTML, JS, Sass." },
  { id: 1, company: "The Air Filter Co.", logo: "T", color: "#64748b", title: "Part-Time React Dev", isNew: false, featured: false, posted: "1mo ago", contract: "Part Time", location: "Worldwide", salary: "$45k - $60k", role: "Frontend", level: "Junior", languages: ["JavaScript"], tools: ["React", "Sass"], desc: "Part-time frontend maintenance and component upgrades using React + Sass." }
];

let jobs = JSON.parse(localStorage.getItem("devhire_jobs_v2")) || defaultJobs;
let saved = JSON.parse(localStorage.getItem("devhire_saved") || "[]");
let applied = JSON.parse(localStorage.getItem("devhire_applied") || "[]");

let selectedCategory = "All";
let activeFilters = [];
let searchText = "";
let locationFilter = "";
let contractFilter = "";
let sortBy = "newest";
let currentView = "all";

function getTags(job) {
  return [job.role, job.level, ...job.languages, ...job.tools];
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  document.getElementById("themeBtn").textContent = isDark ? "☀️ Light" : "🌙 Dark";
}


