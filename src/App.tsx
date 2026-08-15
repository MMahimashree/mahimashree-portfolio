import { useEffect, useRef, useState } from "react";

/* ---------------------------------------------------
   STARFIELD BACKGROUND
--------------------------------------------------- */
function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const context = canvas.getContext("2d");

    if (!context) return;

    // Stable references so TypeScript knows they cannot become null
    // inside the nested animation functions.
    const canvasEl = canvas;
    const ctx = context;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;

    let stars: {
      x: number;
      y: number;
      r: number;
      speed: number;
      phase: number;
    }[] = [];

    let shooters: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
    }[] = [];

    let frameId = 0;

    function resize() {
      width = canvasEl.offsetWidth;
      height = canvasEl.offsetHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvasEl.width = width * dpr;
      canvasEl.height = height * dpr;

      canvasEl.style.width = `${width}px`;
      canvasEl.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = Array.from({ length: 150 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.3 + 0.2,
        speed: Math.random() * 0.02 + 0.003,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    resize();

    window.addEventListener("resize", resize);

    function spawnShooter() {
      if (reduceMotion) return;

      if (Math.random() < 0.006 && shooters.length < 2) {
        shooters.push({
          x: Math.random() * width * 0.6 + width * 0.1,
          y: -10,
          vx: 2.6,
          vy: 2.1,
          life: 0,
          maxLife: 55,
        });
      }
    }

    function drawShooters() {
      const next: typeof shooters = [];

      for (const s of shooters) {
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;

        const alpha = Math.max(0, 1 - s.life / s.maxLife);

        const grad = ctx.createLinearGradient(
          s.x,
          s.y,
          s.x - s.vx * 14,
          s.y - s.vy * 14
        );

        grad.addColorStop(
          0,
          `rgba(230,235,255,${alpha})`
        );

        grad.addColorStop(
          1,
          "rgba(230,235,255,0)"
        );

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;

        ctx.beginPath();

        ctx.moveTo(s.x, s.y);

        ctx.lineTo(
          s.x - s.vx * 14,
          s.y - s.vy * 14
        );

        ctx.stroke();

        if (
          s.life < s.maxLife &&
          s.y < height + 20
        ) {
          next.push(s);
        }
      }

      shooters = next;
    }

    function draw(t: number) {
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const tw = reduceMotion
          ? 0.7
          : 0.5 +
          0.5 *
          Math.sin(
            t * s.speed + s.phase
          );

        ctx.beginPath();

        ctx.arc(
          s.x,
          s.y,
          s.r,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(220,225,255,${tw * 0.8})`;

        ctx.fill();
      }

      spawnShooter();

      drawShooters();

      frameId = requestAnimationFrame(draw);
    }

    frameId = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener(
        "resize",
        resize
      );

      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}
/* ---------------------------------------------------
   NAVBAR
--------------------------------------------------- */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Projects", href: "#projects" },
    { label: "Beyond", href: "#beyond" },
    { label: "Skills", href: "#skills" },
    { label: "Achievements", href: "#achievements" },
    { label: "Contact", href: "#contact" },
  ];

  const headerClass = scrolled
    ? "fixed top-0 z-50 w-full border-b border-white/10 bg-space0/65 backdrop-blur-md transition-all duration-300"
    : "fixed top-0 z-50 w-full border-b border-transparent bg-transparent transition-all duration-300";

  return (
    <header className={headerClass}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12">
        <a
          href="#home"
          aria-label="Go to home"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-violetglow/45 bg-gradient-to-br from-violetglow/30 to-cyanglow/25 font-display text-sm font-bold"
        >
          MM
        </a>

        <ul className="hidden gap-7 text-sm text-slate-400 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="transition-colors hover:text-slate-100"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#contact"
          className="hidden rounded-full border border-cyanglow/40 bg-cyanglow/[0.06] px-5 py-2 text-sm text-cyanglow transition-colors hover:bg-cyanglow/[0.12] md:inline-block"
        >
          Let&apos;s Connect
        </a>

        <button
          type="button"
          className="text-sm text-slate-200 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-space0/95 px-6 py-6 backdrop-blur-md lg:hidden">
          <ul className="flex flex-col gap-4 text-slate-300">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

/* ---------------------------------------------------
   HERO
--------------------------------------------------- */
function Hero() {
  return (
    <section
      id="home"
      className="relative mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-14 px-6 pb-20 pt-32 md:grid-cols-[1.05fr_0.95fr] md:px-12"
    >
      <div>
        <p className="mb-4 text-xs uppercase tracking-[0.2em] text-slate-500">
          Computer Science Engineering
        </p>

        <h1 className="mb-3 font-display text-5xl font-bold leading-[1.08] tracking-tight md:text-6xl">
          <span className="bg-gradient-to-r from-cyanglow via-violetglow to-magentaglow bg-clip-text text-transparent">
            M Mahimashree
          </span>
        </h1>

        <p className="mb-7 text-sm tracking-wide text-slate-400">
          AI Builder &nbsp;•&nbsp; Full-Stack Developer
        </p>

        <p className="mb-1 max-w-xl font-display text-xl font-medium leading-snug text-slate-200 md:text-2xl">
          I build practical software, explore AI, and turn ideas into products.
        </p>

        <p className="my-6 max-w-lg text-[15px] leading-relaxed text-slate-400">
          Computer Science Engineering student who enjoys building web
          applications, experimenting with AI and machine learning, and
          explaining technical ideas in a simple way.
        </p>

        <div className="flex flex-wrap gap-4">
          <a
            href="#projects"
            className="rounded-xl border border-violetglow/50 bg-violetglow/20 px-6 py-3 text-sm font-semibold text-slate-100 transition-all hover:bg-violetglow/30"
          >
            View My Work
          </a>

          <a
            href="/resume.pdf"
            download
            className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm font-medium text-slate-200 transition-all hover:border-white/20"
          >
            Download Resume
          </a>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="rounded-full border border-white/10 px-3 py-1">
            AI / ML
          </span>
          <span className="rounded-full border border-white/10 px-3 py-1">
            Full Stack
          </span>
          <span className="rounded-full border border-white/10 px-3 py-1">
            Java
          </span>
          <span className="rounded-full border border-white/10 px-3 py-1">
            React
          </span>
          <span className="rounded-full border border-white/10 px-3 py-1">
            Spring Boot
          </span>
        </div>
      </div>

      <div className="relative mx-auto h-[300px] w-[300px] md:h-[370px] md:w-[370px]">
        <div
          className="absolute inset-0 rounded-full p-[3px]"
          style={{
            background:
              "conic-gradient(from 0deg, #22D3EE, #8B5CF6, #C026D3, #22D3EE)",
            boxShadow: "0 0 50px rgba(139,92,246,0.3)",
          }}
        >
          <div className="h-full w-full overflow-hidden rounded-full bg-gradient-to-br from-[#171d40] to-[#0b0f26]">
            <img
              src="/src/assets/profile.jpg"
              alt="M Mahimashree"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="absolute -right-5 top-10 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs text-slate-300 backdrop-blur-md">
          <span className="text-cyanglow">✦</span> Build
        </div>

        <div className="absolute -bottom-4 -left-6 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs text-slate-300 backdrop-blur-md">
          <span className="text-violetglow">✦</span> Explain
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   ABOUT
--------------------------------------------------- */
function About() {
  const cards = [
    {
      num: "01",
      title: "BUILD",
      text: "Turning ideas into working software, useful products and practical solutions.",
    },
    {
      num: "02",
      title: "LEARN",
      text: "Exploring AI, full-stack development and new technologies by actually building.",
    },
    {
      num: "03",
      title: "EXPLAIN",
      text: "Breaking technical concepts into simple, understandable explanations.",
    },
  ];

  return (
    <section
      id="about"
      className="relative mx-auto max-w-7xl px-6 py-28 md:px-12 lg:py-36"
    >
      {/* Small label */}
      <div className="mb-5 flex items-center gap-3">
        <span className="h-px w-10 bg-violetglow" />

        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-violetglow">
          About Me
        </p>
      </div>

      {/* Main heading */}
      <h2 className="max-w-5xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-slate-100 sm:text-5xl md:text-6xl">
        Curious enough to learn.
        <br />

        <span className="bg-gradient-to-r from-cyanglow via-violetglow to-magentaglow bg-clip-text text-transparent">
          Practical enough to build.
        </span>
      </h2>

      {/* Description */}
      <p className="mt-8 max-w-4xl text-base leading-8 text-slate-400 sm:text-lg md:text-xl md:leading-9">
        I am a Computer Science Engineering student who enjoys turning ideas
        into working products, experimenting with AI-assisted development,
        and making technical concepts easier to understand.
      </p>

      <p className="mt-4 max-w-4xl text-base leading-8 text-slate-500 sm:text-lg md:leading-9">
        I learn best by building, presenting, testing ideas and improving them
        through feedback.
      </p>

      {/* BUILD / LEARN / EXPLAIN */}
      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.num}
            className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:border-violetglow/40 hover:bg-white/[0.06] md:p-8"
          >
            {/* Glow */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violetglow/10 blur-3xl transition-all duration-500 group-hover:bg-violetglow/20" />

            {/* Number */}
            <span className="relative font-display text-sm font-semibold tracking-widest text-violetglow">
              {card.num}
            </span>

            {/* Title */}
            <h3 className="relative mt-5 font-display text-2xl font-bold tracking-wide text-slate-100">
              {card.title}
            </h3>

            {/* Text */}
            <p className="relative mt-4 text-base leading-7 text-slate-400">
              {card.text}
            </p>
          </div>
        ))}
      </div>

      {/* LEETCODE ACHIEVEMENT */}
      <div className="relative mt-10 overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-r from-cyan-400/[0.06] via-white/[0.03] to-violet-500/[0.06] p-7 backdrop-blur-md sm:p-9">

        {/* Background glow */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">

          {/* Left */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-400">
              Problem Solving
            </p>

            <h3 className="mt-3 font-display text-2xl font-bold text-slate-100 sm:text-3xl">
              LeetCode 100 Days Badge
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Consistency matters.
            </p>

            {/* LeetCode link */}
            <a
              href="https://leetcode.com/u/MMahimashree_23/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/[0.06] px-5 py-3 text-sm font-semibold text-cyan-300 transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-400/[0.12] hover:text-cyan-200"
            >
              View my LeetCode profile
              <span>↗</span>
            </a>
          </div>

          {/* Badge */}
          <div className="flex shrink-0 justify-center md:justify-end">
            <div className="group relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl border border-cyan-400/20 bg-slate-950/60 p-3 shadow-lg shadow-cyan-500/10 transition-all duration-500 hover:scale-105">

              <img
                src="/images/leetcode-100-days.png"
                alt="LeetCode 100 Days Badge"
                className="h-full w-full object-contain"
                onError={(e) => {
                  console.error(
                    "Could not load LeetCode badge image: /images/leetcode-100-days.png"
                  );
                  e.currentTarget.style.display = "none";
                }}
              />

            </div>
          </div>

        </div>
      </div>

      {/* Bottom statement */}
      <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-lg font-semibold text-slate-300">
          Build. Learn. Explain. Repeat.
        </p>

        <p className="text-sm text-slate-500">
          Always curious. Always building.
        </p>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   PROJECTS
--------------------------------------------------- */
function Projects() {
  const projects = [
    {
      name: "AI Resume Screener",
      period: "2026",
      image: "/images/resume-screener.png",
      tech: ["Python", "AI/ML", "NLP", "TF-IDF", "Groq"],
      description:
        "An AI-powered resume screening application that analyzes resumes, identifies relevant skills, predicts suitable career roles, and provides explainable results.",
      github: "https://github.com/MMahimashree/resume-screener",
    },
    {
      name: "TaskOrbit",
      period: "2026",
      image: "/images/taskorbit.png",
      tech: ["MongoDB", "Express.js", "React", "Node.js", "JWT"],
      description:
        "A full-stack task management application designed to organize tasks, track progress, and provide a clean dashboard experience.",
      github: "https://github.com/MMahimashree/taskorbit",
    },
    {
      name: "Mahi Orbit — HR Dashboard",
      period: "2026",
      image: "/images/mahi-orbit.png",
      tech: ["React.js", "Spring Boot", "PostgreSQL", "Hibernate", "REST APIs"],
      description:
        "A full-stack HR management system for employee management, department administration, search, and salary analytics.",
      github:
        "https://github.com/MMahimashree/mahi-orbit-hr-dashboard-frontend",
    },
    {
      name: "MedBot",
      period: "2025",
      image: "/images/medbot.png",
      tech: ["Python", "Streamlit", "Scikit-learn", "TF-IDF"],
      description:
        "An AI-based medical assistant that uses symptom information to provide preliminary predictions and supports doctor recommendation and appointment workflows.",
      github: "https://github.com/MMahimashree/Medbot",
    },
  ];

  return (
    <section
      id="projects"
      className="mx-auto max-w-6xl px-6 py-24 md:px-12"
    >
      <h2 className="mb-4 font-display text-3xl font-bold text-slate-100 md:text-4xl">
        Things I have Built
      </h2>

      <p className="mb-14 max-w-2xl text-[15px] leading-relaxed text-slate-400">
        A selection of projects where I explored AI, full-stack development,
        backend systems, and practical problem solving.
      </p>

      <div className="grid gap-8 md:grid-cols-2">
        {projects.map((p) => (
          <div
            key={p.name}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-cyanglow/40"
          >
            {/* PROJECT IMAGE */}
            <div className="relative h-64 overflow-hidden bg-[#080d20]">
              <img
                src={p.image}
                alt={p.name}
                className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                onError={(e) => {
                  console.error(`Could not load image: ${p.image}`);
                  e.currentTarget.style.display = "none";
                }}
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050816] via-transparent to-transparent opacity-70" />
            </div>

            {/* PROJECT CONTENT */}
            <div className="p-7">
              <div className="mb-1 flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-semibold text-slate-100">
                  {p.name}
                </h3>
              </div>

              <p className="mb-4 text-xs text-slate-500">{p.period}</p>

              <p className="mb-5 text-sm leading-relaxed text-slate-400">
                {p.description}
              </p>

              <div className="mb-6 flex flex-wrap gap-2">
                {p.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-300"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <a
                href={p.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-cyanglow transition-colors hover:text-violetglow hover:underline"
              >
                View on GitHub →
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
/* ---------------------------------------------------
   BEYOND THE CLASSROOM
--------------------------------------------------- */
function BeyondClassroom() {
  const experiences = [
    {
      number: "01",
      category: "ENTREPRENEURSHIP",
      title: "Task Handy",
      subtitle: "Workforce Technology / Gig Economy",
      image: "/images/task-handy.png",
      description:
        "Explored entrepreneurship by developing and presenting Task Handy, a workforce technology idea focused on connecting people with opportunities in the gig economy.",
      details: "EMERGE 2026 • Canara Innovation Foundation",
      badge: "2nd Prize — Final Pitch Day",
    },
    {
      number: "02",
      category: "EXPERIENCE",
      title: "EMERGE 2026",
      subtitle: "Innovation • Mentorship • Communication",
      image: "/images/emerge.png",
      description:
        "An experience that pushed me beyond building projects — interacting with innovators, mentors and entrepreneurs, presenting ideas, asking questions and learning how technology can become a real-world solution.",
      details: "Entrepreneurship & Innovation",
      badge: "Present • Learn • Connect",
    },
    {
      number: "03",
      category: "COMMUNITY",
      title: "Hackathons & Technical Events",
      subtitle: "Build • Collaborate • Present",

      // 👇 THREE HACKATHON IMAGES
      images: [
        "/images/hackathon.png",
        "/images/hackathon-2.png",
        "/images/hackathon-3.png",
      ],

      description:
        "Participated in technical events and hackathons that challenged me to build under time pressure, work with a team and present practical solutions.",
      details: "Incepti'26 • SAP Hackfest • Srinathon",
      badge: "Top 7 • Team Lead • 24-Hour Hackathon",
    },
  ];

  // Controls the Hackathon image
  const [hackathonImage, setHackathonImage] = useState(0);

  const nextHackathonImage = () => {
    setHackathonImage((current) => (current + 1) % 3);
  };

  const previousHackathonImage = () => {
    setHackathonImage((current) => (current - 1 + 3) % 3);
  };

  return (
    <section
      id="beyond"
      className="relative overflow-hidden px-6 py-24 sm:px-10 lg:px-16"
    >
      <div className="mx-auto max-w-6xl">

        {/* Section heading */}
        <div className="mb-14 max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-fuchsia-400">
            Beyond the Classroom
          </p>

          <h2 className="text-4xl font-bold tracking-tight text-slate-100 sm:text-5xl">
            Building more than software.
          </h2>

          <p className="mt-6 text-base leading-7 text-slate-400 sm:text-lg">
            Some of the experiences that shaped how I communicate,
            collaborate, present ideas and think about technology beyond
            college projects.
          </p>
        </div>

        {/* Experience cards */}
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">

          {experiences.map((item) => (
            <article
              key={item.number}
              className="group overflow-hidden rounded-3xl border border-slate-700/60 bg-slate-900/70 shadow-xl shadow-black/10 backdrop-blur-md transition-all duration-500 hover:-translate-y-2 hover:border-cyan-400/50 hover:shadow-cyan-500/10"
            >

              {/* Image */}
              <div className="relative h-64 overflow-hidden bg-[#080d20]">

                <img
                  src={
                    item.images
                      ? item.images[hackathonImage]
                      : item.image
                  }
                  alt={item.title}
                  className="h-full w-full object-contain transition-all duration-500 group-hover:scale-105"
                />

                {/* Image overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#080d20] via-transparent to-transparent opacity-80" />

                {/* Number */}
                <div className="absolute left-5 top-5 z-10">
                  <span className="text-xs font-medium tracking-[0.25em] text-slate-300/80">
                    {item.number} / {item.category}
                  </span>
                </div>

                {/* 👇 HACKATHON CONTROLS */}
                {item.images && (
                  <>
                    {/* Previous button */}
                    <button
                      onClick={previousHackathonImage}
                      className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:scale-110 hover:bg-black/80"
                      aria-label="Previous hackathon image"
                    >
                      ←
                    </button>

                    {/* Next button */}
                    <button
                      onClick={nextHackathonImage}
                      className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:scale-110 hover:bg-black/80"
                      aria-label="Next hackathon image"
                    >
                      →
                    </button>

                    {/* Image counter */}
                    <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs text-white backdrop-blur-md">
                      {hackathonImage + 1} / {item.images.length}
                    </div>
                  </>
                )}
              </div>

              {/* Content */}
              <div className="p-6">

                <h3 className="text-2xl font-bold text-slate-100">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm font-semibold text-violet-300">
                  {item.subtitle}
                </p>

                <p className="mt-5 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>

                <p className="mt-5 text-xs leading-5 text-slate-500">
                  {item.details}
                </p>

                <div className="mt-5 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/5 px-3 py-1.5">
                  <span className="text-xs font-medium text-cyan-300">
                    {item.badge}
                  </span>
                </div>

              </div>
            </article>
          ))}

        </div>

        {/* Communication highlight */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-r from-violet-500/10 via-slate-900/80 to-cyan-500/10 p-8 text-center backdrop-blur-md sm:p-12">

          <p className="text-2xl font-semibold text-slate-100 sm:text-3xl">
            I enjoy explaining technology.
          </p>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
            Whether it is presenting an idea, working with a team or
            explaining a technical concept, I enjoy making technology
            easier to understand.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">

            <span className="rounded-full border border-violet-400/30 bg-violet-400/5 px-4 py-2 text-sm text-violet-300">
              Communication
            </span>

            <span className="rounded-full border border-cyan-400/30 bg-cyan-400/5 px-4 py-2 text-sm text-cyan-300">
              Leadership
            </span>

            <span className="rounded-full border border-fuchsia-400/30 bg-fuchsia-400/5 px-4 py-2 text-sm text-fuchsia-300">
              Entrepreneurship
            </span>

            <span className="rounded-full border border-slate-500/40 bg-slate-800/40 px-4 py-2 text-sm text-slate-300">
              Teamwork
            </span>

          </div>
        </div>

      </div>
    </section>
  );
}
/* ---------------------------------------------------
   SKILLS
--------------------------------------------------- */
function Skills() {
  const groups = [
    {
      title: "Languages",
      items: ["Java", "Python", "JavaScript", "C", "SQL"],
    },
    {
      title: "Backend",
      items: [
        "Spring Boot",
        "Spring Data JPA",
        "Hibernate",
        "REST APIs",
        "JDBC",
        "Node.js",
        "Express.js",
      ],
    },
    {
      title: "Frontend",
      items: [
        "React.js",
        "HTML5",
        "CSS3",
        "Tailwind CSS",
        "Bootstrap",
      ],
    },
    {
      title: "AI / ML",
      items: [
        "Scikit-learn",
        "NLP",
        "TF-IDF",
        "Machine Learning",
        "Groq API",
        "LLaMA 3",
      ],
    },
    {
      title: "Databases",
      items: ["PostgreSQL", "MySQL", "MongoDB", "SQLite"],
    },
    {
      title: "Core CS",
      items: ["OOP", "DBMS", "Data Structures", "MVC Architecture"],
    },
    {
      title: "Developer Tools",
      items: [
        "Git",
        "GitHub",
        "Maven",
        "Postman",
        "Swagger",
        "OpenAPI",
        "VS Code",
        "Eclipse",
      ],
    },
    {
      title: "Deployment",
      items: ["Vercel", "Render", "Railway"],
    },
  ];

  return (
    <section id="skills" className="mx-auto max-w-6xl px-6 py-24 md:px-12">
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-violetglow">
        Toolkit
      </div>

      <h2 className="mb-14 font-display text-3xl font-bold text-slate-100 md:text-4xl">
        Skills
      </h2>

      <div className="grid gap-5 md:grid-cols-2">
        {groups.map((group) => (
          <div
            key={group.title}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition-all hover:border-violetglow/20"
          >
            <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-violetglow">
              {group.title}
            </h3>

            <div className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   EDUCATION
--------------------------------------------------- */
function Education() {
  const items = [
    {
      school: "Canara Engineering College",
      degree: "Bachelor of Engineering — Computer Science",
      location: "Mangalore, India",
      detail: "CGPA: 8.29",
    },
    {
      school: "Carmel Composite Pre-University College",
      degree: "Pre-University Course — PCMC",
      location: "Modankap, Karnataka",
      detail: "Percentage: 78%",
    },
  ];

  return (
    <section id="education" className="mx-auto max-w-5xl px-6 py-24 md:px-12">
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-500">
        Academic Journey
      </div>

      <h2 className="mb-14 font-display text-3xl font-bold text-slate-100 md:text-4xl">
        Education
      </h2>

      <div className="space-y-6">
        {items.map((item) => (
          <div
            key={item.school}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md"
          >
            <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-100">
                  {item.school}
                </h3>
                <p className="text-sm text-slate-400">{item.degree}</p>
              </div>

              <div className="text-sm text-slate-500 md:text-right">
                <p>{item.location}</p>
                <p>{item.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   CERTIFICATIONS
--------------------------------------------------- */
function Certifications() {
  const certs = [
    {
      name: "Java Programming Certification",
      org: "Infosys Springboard",
      year: "2026",
    },
    {
      name: "Java Full Stack Placement Training",
      org: "QSpiders",
      year: "2026",
    },
    {
      name: "MERN Stack Bootcamp",
      org: "Canara Engineering College",
      year: "2025",
    },
  ];

  return (
    <section
      id="certifications"
      className="mx-auto max-w-5xl px-6 py-24 md:px-12"
    >
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-cyanglow">
        Learning
      </div>

      <h2 className="mb-14 font-display text-3xl font-bold text-slate-100 md:text-4xl">
        Certifications
      </h2>

      <div className="grid gap-5 md:grid-cols-3">
        {certs.map((cert) => (
          <div
            key={cert.name}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md"
          >
            <h3 className="mb-2 font-display text-sm font-semibold leading-relaxed text-slate-100">
              {cert.name}
            </h3>
            <p className="text-xs text-slate-400">{cert.org}</p>
            <p className="mt-1 text-xs text-slate-500">{cert.year}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   ACHIEVEMENTS
--------------------------------------------------- */
function Achievements() {
  const achievements = [
    {
      title: "Inceptio'26 Medical Ideathon",
      org: "AIC NITTE • 2026",
      detail:
        "Top 7 among 52 teams — won ₹2,500 for RescueSync, an offline emergency triage system.",
    },
    {
      title: "Entrepreneurship Development Program",
      org: "Canara Engineering College • 2025",
      detail:
        "2nd Prize (₹1,500) at Final Pitch Day for an innovative startup idea — Task Handy.",
    },
    {
      title: "SAP Hackfest 2025",
      org: "SAP Labs",
      detail:
        "Led Team BiasBreakers as Team Lead in the State Hub Round with a hiring-focused AI solution.",
    },
    {
      title: "Srinathon 2.0 Hackathon",
      org: "Srinivas Institute of Technology • 2025",
      detail:
        "Prototyped and presented a working technical solution within a 24-hour hackathon.",
    },
  ];

  return (
    <section
      id="achievements"
      className="mx-auto max-w-5xl px-6 py-24 md:px-12"
    >
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-magentaglow">
        Milestones
      </div>

      <h2 className="mb-14 font-display text-3xl font-bold text-slate-100 md:text-4xl">
        Achievements
      </h2>

      <div className="grid gap-6 md:grid-cols-2">
        {achievements.map((achievement, index) => (
          <div
            key={achievement.title}
            className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition-all hover:-translate-y-1 hover:border-magentaglow/30"
          >
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full border border-magentaglow/20 bg-magentaglow/[0.06] text-xs text-magentaglow">
              0{index + 1}
            </div>

            <h3 className="mb-1 font-display text-base font-semibold text-slate-100">
              {achievement.title}
            </h3>

            <p className="mb-3 text-xs text-slate-500">{achievement.org}</p>

            <p className="text-sm leading-relaxed text-slate-400">
              {achievement.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   CONTACT
--------------------------------------------------- */
function Contact() {
  return (
    <section
      id="contact"
      className="mx-auto max-w-4xl px-6 py-28 text-center md:px-12"
    >
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-cyanglow">
        Contact
      </div>

      <h2 className="mb-4 font-display text-3xl font-bold text-slate-100 md:text-5xl">
        Let&apos;s build something meaningful.
      </h2>

      <p className="mx-auto mb-10 max-w-2xl text-slate-400">
        Have an idea, opportunity, or technical problem worth exploring?
        I&apos;d love to connect.
      </p>

      <div className="flex flex-wrap justify-center gap-4">
        <a
          href="https://github.com/MMahimashree"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm text-slate-200 transition-colors hover:border-white/20"
        >
          GitHub
        </a>

        <a
          href="https://linkedin.com/in/mmahimashree"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm text-slate-200 transition-colors hover:border-white/20"
        >
          LinkedIn
        </a>

        <a
          href="mailto:mmahimashree@gmail.com"
          className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3 text-sm text-slate-200 transition-colors hover:border-white/20"
        >
          Email
        </a>

        <a
          href="/resume.pdf"
          download
          className="rounded-xl border border-violetglow/50 bg-violetglow/20 px-6 py-3 text-sm font-semibold text-slate-100"
        >
          Resume
        </a>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
   FOOTER
--------------------------------------------------- */
function Footer() {
  return (
    <footer className="border-t border-white/10 px-6 py-10 text-center text-sm text-slate-500 md:px-12">
      <p className="mb-1 font-display text-slate-300">M Mahimashree</p>
      <p>Built with curiosity, code and AI.</p>
    </footer>
  );
}

/* ---------------------------------------------------
   APP
--------------------------------------------------- */
export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Starfield />
      <Navbar />

      <main>
        <Hero />
        <About />
        <Projects />
        <BeyondClassroom />
        <Skills />
        <Education />
        <Certifications />
        <Achievements />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
