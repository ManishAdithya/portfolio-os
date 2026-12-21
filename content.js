/*
 * ============================================================
 *  PORTFOLIO CONTENT — edit this file only.
 * ============================================================
 *  Every section of index.html is filled from here. Leave a field as "" (or an
 *  empty list) to hide it. Fields kept from the Portfolio OS version that this
 *  site ignores: color, timezone, year.
 */
window.PORTFOLIO = {
  name: "Manish Adithya P V",
  firstName: "Manish",
  role: "CSE Student · Software Developer · AI/ML Enthusiast",
  tagline: "Building intelligent solutions at the intersection of AI, ML and software engineering.",
  location: "Hyderabad, Telangana, India",
  timezone: "Asia/Kolkata",
  status: "Open to work",
  // Logo used on the boot screen, Start button and browser tab. Empty = first letter of your name.
  logo: "assets/logo.png",
  // Picture in the avatar circles (login, README, recruiter mode). Empty = initials.
  avatar: "assets/logo.png",

  about: [
    "I'm a Computer Science and Engineering student at Amrita Vishwa Vidyapeetham. I'm curious about how technology works beneath the surface, particularly in machine learning, artificial intelligence and software engineering.",
    "I enjoy exploring new technologies, understanding complex systems, and turning theoretical concepts into practical skills. I'm someone who values continuous learning, experimentation, and understanding the reasoning behind how things work.",
    "Beyond development, I'm interested in reverse engineering, problem-solving, competitive programming, and exploring the security side of software. I also enjoy documenting my technical learnings and sharing insights through Medium."
  ],

  facts: [
    ["Based in", "Hyderabad, India"],
    ["Studying", "B.Tech CSE"],
    ["Focus", "AI/ML and SDE"],
    ["Also into", "Security"]
  ],

  email: "5h3nronpv@gmail.com",
  socials: [
    { label: "GitHub", url: "https://github.com/ManishAdithya", icon: "brand-github" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/manish-adithya-p-v-215b32287/", icon: "brand-linkedin" },
    { label: "Medium", url: "https://medium.com/@5h3nron", icon: "brand-medium" }
  ],

  // Add jobs or internships here when you have them. The section hides while this is empty.
  // Example: { role: "Intern", company: "Company", period: "2026", points: ["What you did"] }
  experience: [],

  education: [
    { degree: "B.Tech, Computer Science and Engineering", school: "Amrita Vishwa Vidyapeetham, Amritapuri Campus", period: "" }
  ],

  // color: any CSS color. icon: any Tabler icon name (https://tabler.io/icons)
  // Leave a link as "" to hide its button. links.demo: an animated demo (GIF, or an MP4/WebM video, played muted unless demoSound: true); image: a still, used when there is no demo.
  projects: [
    {
      id: "preptrack",
      title: "PrepTrack",
      tagline: "Study hub for a college class, run by its students",
      description: "A study platform for one college class: notes, slides, previous year question papers and exam dates in one place, shared and reviewed by the students themselves. Live for the EEE 2024 batch at Amrita, with separate student, class representative (CR) and owner dashboards, a class forum and an exam countdown. Installable as an app (PWA) on laptops and phones.",
      tech: ["React", "Vite", "Tailwind CSS", "Node.js", "Express", "MongoDB", "JWT", "Vercel Blob"],
      year: "2026",
      color: "#ff7a59",
      icon: "school",
      highlights: [
        "Community review: uploads go live after CR approval or 5 Helpful votes",
        "XP leaderboard, class forum and exam countdown",
        "Roll-number sign-in with JWT, bcrypt and account lockout",
        "Installable PWA, files stored on Vercel Blob"
      ],
      links: { demo: "assets/preptrack-demo.mp4", live: "https://preptrack-app.vercel.app", code: "https://github.com/ManishAdithya/PrepTrack" }
    },
    {
      id: "pyq-lens",
      title: "PYQ Lens",
      tagline: "Find out what your exam keeps asking",
      description: "Give PYQ Lens a few years of previous year question papers for a subject, as PDFs or phone photos. It reads every question, groups them by topic, and shows which topics come up most, which are rising, which questions repeat, and what might be due this year. It runs on your own computer: no account, no API key, and your papers never leave your machine. You can also open it from your phone over home Wi-Fi or a hotspot and upload photos straight from the camera. Free and open source.",
      tech: ["Python", "FastAPI", "SQLAlchemy", "SQLite", "PyMuPDF", "RapidOCR", "scikit-learn", "React", "TypeScript", "Vite", "PWA", "Docker"],
      year: "2026",
      color: "#3b9eff",
      icon: "zoom-scan",
      highlights: [
        "Study-first ranking by how often a topic is asked, its marks and how recently",
        "Rising and due topics, repeated questions and a year-by-year marks heatmap",
        "Drop a pile of photos: sorted into papers by header, numbering and print style",
        "On-device OCR turns photos upright and keeps diagrams with their questions",
        "Local-only and private: no sign-up, one SQLite file, installable as an app",
        "Use it from your phone over Wi-Fi or a hotspot, with a step-by-step AI setup prompt"
      ],
      links: { demo: "assets/pyq-lens-demo.mp4", live: "https://pyq-lens.vercel.app", code: "https://github.com/ManishAdithya/pyq-lens" }
    },
    {
      id: "bhashify",
      title: "Bhashify",
      tagline: "Your Telugu group chat, in English",
      description: "A Chrome extension for WhatsApp Web that tells people who don't speak Telugu what their Telugu group chat said. Pick a time range and get an English summary: the important details (deadlines, exams, payments, links), who said what, and what you need to do. Any message can be translated right inside the chat. Behind it is an LLM backend that understands Telugu the way people actually type it: in English letters mixed with English (\"Telglish\"), with no fixed spelling, in any dialect. It comes with a hand-reviewed dataset and an evaluation pipeline that measures how well it really works.",
      tech: ["Python", "FastAPI", "Chrome Extension", "GPT-OSS-120B", "Gemini", "Groq", "RAG", "SSE", "Docker", "Vercel"],
      year: "2026",
      color: "#ff8a1f",
      icon: "language",
      highlights: [
        "Summaries of any period: deadlines, payments, who said what and your to-dos",
        "77% correct meaning on 140 held-out sentences, graded by a separate judge model",
        "Grounded support agent: right help article first 96% of the time, never guesses",
        "Telugu-script pivot, retrieved examples and parallel dialect detection, streamed over SSE",
        "77 Python and 6 JavaScript tests, GitHub Actions CI, Docker image"
      ],
      links: { demo: "assets/bhashify-demo.mp4", live: "https://bhashify.vercel.app/", code: "https://github.com/ManishAdithya/Bhashify" }
    },
    {
      id: "sentra",
      title: "Sentra",
      tagline: "A screen guard that knows who is sitting at your PC",
      description: "Win+L only protects you when you remember to press it, and presence sensors can't tell who is there. Sentra runs in the Windows tray and watches the webcam: it locks the PC when you walk away, when someone else sits down, or when a photo is held up to the camera, and covers your screens when someone behind you looks at them. It recognises you from the eye region alone (periocular biometrics), so it keeps working with a mask on. Everything runs on your own CPU, and only a revocable 1024-bit code is stored: no photo, no raw face data.",
      tech: ["Python", "MediaPipe", "DINOv2", "ONNX Runtime", "OpenCV", "scikit-learn", "BioHashing", "Windows DPAPI", "pytest"],
      year: "2026",
      color: "#2fd6a0",
      icon: "shield-lock",
      highlights: [
        "Locks when you leave, when a stranger sits down or when no live face is confirmed",
        "Privacy shield on every monitor when someone looks over your shoulder",
        "Mask-robust: 12.4% EER masked vs 29.9% for a conventional face model",
        "Blink liveness stopped 99 of 100 simulated printed-photo attacks",
        "Cancelable BioHash templates keyed by your PIN, encrypted with DPAPI",
        "Watchdog, camera-health checks and verified locks; 72 unit tests"
      ],
      links: { demo: "assets/sentra-demo.mp4", live: "https://sentra-auth.vercel.app", code: "https://github.com/ManishAdithya/Sentra" }
    },
    {
      id: "quietweb",
      title: "QuietWeb",
      tagline: "See what the web sees",
      description: "A local-first Chrome extension that shows, in plain language, who a web page talks to and what it learns about you: trackers, fingerprinting, cookies, permissions and the web of third parties behind every page. It scores each site's privacy exposure with an itemised, explainable 0-100 score, and can block trackers with Chrome's own blocking engine. Everything happens on your device: no telemetry, no analytics, no accounts.",
      tech: ["TypeScript", "Chrome Extension (MV3)", "Declarative Net Request", "Canvas", "Vitest", "Playwright", "three.js", "GSAP"],
      year: "2026",
      color: "#c6f24e",
      icon: "eye-off",
      highlights: [
        "Every request classed as first-party, tracker, essential service or unknown",
        "Bundled tracker list of 4,034 domains from 1,798 organisations, offline",
        "Fingerprinting detection across canvas, WebGL, audio, fonts and more, graded by evidence",
        "Cookie audit that never stores values, plus permission and Permissions-Policy checks",
        "Interactive tracking graph and an explainable privacy score",
        "Blocking with per-site controls and a before/after protection comparison"
      ],
      links: { demo: "assets/quietweb-demo.mp4", live: "https://quietweb.vercel.app", code: "https://github.com/ManishAdithya/Quietweb" }
    },
    {
      id: "bvi-navigation",
      title: "BVI Navigation",
      tagline: "A navigation assistant for blind and visually impaired people that remembers the route",
      description: "A context-aware navigation prototype for blind and visually impaired (BVI) people. A chest camera feeds YOLO obstacle detection, hazard triage, a lightweight visual SLAM and a persistent route memory, and the user hears where each hazard is through 3D spatial (HRTF) audio. Urgent hazards skip the queue and go straight to audio. Everything else is remembered across walks, so a known hazard can be announced before the camera sees it again.",
      tech: ["Python", "YOLO (Ultralytics)", "OpenCV", "NumPy", "SciPy", "SQLite", "HRTF / SOFA audio", "sounddevice", "ESP32", "pytest"],
      year: "2026",
      color: "#22c7a9",
      icon: "eye",
      highlights: [
        "Six-tier design: sensing, perception, hazard triage, memory, reasoning and spatial audio",
        "Urgent hazards take a low-latency bypass straight to the audio layer",
        "Route memory in SQLite with class-aware decay: a person fades in about a minute, a pothole lasts weeks",
        "Memory cues warned 3.4-4.1 s before the camera's alert in simulated repeat walks",
        "Monocular visual SLAM with loop closure keeps remembered hazards in the same place across walks",
        "Top-k hazards sonified with separate urgent, path and memory sounds to avoid audio overload"
      ],
      image: "assets/bvi-navigation-poster.jpg",
      demoSound: true,
      links: { demo: "assets/bvi-navigation-demo.mp4", live: "", code: "https://github.com/ManishAdithya/BVI-navigation" }
    }
  ],

  // Security write-ups on Medium, newest first. The section hides while posts is empty.
  // kind groups the filter buttons. image: the post's cover (any URL). minutes: read time.
  // Optional stats, shown when filled in: views, reads, claps.
  blog: {
    url: "https://medium.com/@5h3nron",
    handle: "@5h3nron",
    posts: [
      {
        title: "Analyzing a new Persian Malware (I'll call it Netix)",
        url: "https://medium.com/@5h3nron/analyzing-a-new-persian-malware-ill-call-it-netix-a37c934b5cb2",
        date: "2025-04-27", minutes: 10, kind: "Malware analysis",
        summary: "A deep breakdown of an Android banking trojan aimed at Iranian bank users: hidden C2 servers, forced SMS and contact permissions, data theft, persistence through Firebase, and ransomware-style behaviour.",
        tags: ["Android malware", "Banking trojan", "Reverse engineering"],
        image: "https://cdn-images-1.medium.com/max/600/1*l7PhhX0URhcG2ARxdgEMZg.png"
      },
      {
        title: "Analyzing a Malicious Android APK: The Iranian APK, Sana System",
        url: "https://medium.com/@5h3nron/analyzing-a-malicious-android-apk-the-iranian-apk-sana-system-bebeddec87d8",
        date: "2024-11-14", minutes: 4, kind: "Malware analysis",
        summary: "How an Android app tricks users into granting SMS access, then intercepts and stores their messages. Covers its data storage, WebView handling and SMS interception code.",
        tags: ["Android malware", "Static analysis", "SMS interception"],
        image: "https://cdn-images-1.medium.com/max/600/1*3vPfNaweDfn7PU6_KXmGjw.png"
      },
      {
        title: "Solving the Mobisec Challenge: DefCamp 2024",
        url: "https://medium.com/@5h3nron/solving-the-mobisec-challenge-defcamp-2024-ad3376afaaf4",
        date: "2024-10-25", minutes: 4, kind: "CTF write-up",
        summary: "Analysing and exploiting the Mobisec Android app from DefCamp 2024: spotting the flaw, scripting UUID checks and reversing hashes to pull out the flags.",
        tags: ["DefCamp", "Android", "Hash reversing"],
        image: "https://cdn-images-1.medium.com/max/600/1*AUZJItbZ9d_-TO_2ymlDvw.png"
      },
      {
        title: "HTB “Saw” Challenge: The Saw APK",
        url: "https://medium.com/@5h3nron/htb-saw-challenge-the-saw-apk-d4be714b0a0e",
        date: "2024-09-09", minutes: 6, kind: "CTF write-up",
        summary: "Reverse engineering the Saw APK from Hack The Box, from the Java code down to its native library in IDA, to uncover the hidden flag.",
        tags: ["Hack The Box", "Android", "Native code", "IDA"],
        image: "https://cdn-images-1.medium.com/max/600/1*5NIlLtOQh1JsBAHqf-H01A.png"
      },
      {
        title: "Hacking SpacePeng with Frida: Game Hacking and Script Exploits",
        url: "https://medium.com/@5h3nron/hacking-spacepeng-with-frida-a-deep-dive-into-game-hacking-and-script-exploits-559e7546fab2",
        date: "2024-08-17", minutes: 4, kind: "Game hacking",
        summary: "Using Frida to hook a mobile game at runtime and add cheats: infinite lives, rapid fire, invisibility and more, with the scripts explained.",
        tags: ["Frida", "Dynamic instrumentation", "Android"],
        image: "https://cdn-images-1.medium.com/max/600/1*BKOTCNXsCeS0KGqpGjKKqg.png"
      },
      {
        title: "Exploring Vulnerabilities in the DIVA APK: A Comprehensive Approach",
        url: "https://medium.com/@5h3nron/exploring-vulnerabilities-in-diva-apk-a-comprehensive-analysis-1f7caba33e9e",
        date: "2024-07-29", minutes: 8, kind: "App security",
        summary: "Working through all 13 challenges of DIVA, the deliberately vulnerable Android app, with JADX and ADB: insecure logging, hardcoded keys, insecure data storage, input validation and access control flaws.",
        tags: ["DIVA", "Android", "JADX", "ADB"],
        image: "https://miro.medium.com/v2/resize:fit:1024/1*fa_cIYEiRfuE8dbqyqkM1w.png"
      }
    ]
  },

  // level: 0-100 (rough self-rating). group is used for sections in the Task Manager.
  skills: [
    { name: "Python",     level: 90, group: "Languages" },
    { name: "Java",       level: 75, group: "Languages" },
    { name: "JavaScript", level: 78, group: "Languages" },

    { name: "Machine Learning",  level: 82, group: "AI / ML" },
    { name: "Deep Learning",     level: 75, group: "AI / ML" },
    { name: "Computer Vision",   level: 80, group: "AI / ML" },
    { name: "NLP and LLMs",      level: 80, group: "AI / ML" },
    { name: "PyTorch",           level: 75, group: "AI / ML" },
    { name: "OpenCV",            level: 80, group: "AI / ML" },
    { name: "YOLO",              level: 78, group: "AI / ML" },
    { name: "Scikit-learn",      level: 75, group: "AI / ML" },
    { name: "NumPy / Pandas",    level: 85, group: "AI / ML" },
    { name: "Prompt Engineering", level: 82, group: "AI / ML" },

    { name: "React.js",   level: 78, group: "Frameworks" },
    { name: "Express.js", level: 70, group: "Frameworks" },
    { name: "Flask",      level: 72, group: "Frameworks" },
    { name: "Full Stack Development", level: 75, group: "Frameworks" },

    { name: "PostgreSQL",     level: 70, group: "Databases and tools" },
    { name: "SQLite",         level: 72, group: "Databases and tools" },
    { name: "Room Database",  level: 68, group: "Databases and tools" },
    { name: "Git",            level: 82, group: "Databases and tools" },
    { name: "Docker",         level: 65, group: "Databases and tools" },
    { name: "Android Studio", level: 72, group: "Databases and tools" },

    { name: "Android App Hacking",    level: 75, group: "Security" },
    { name: "Penetration Testing",    level: 72, group: "Security" },
    { name: "Vulnerability Analysis", level: 72, group: "Security" },
    { name: "Malware Analysis",       level: 65, group: "Security" },
    { name: "Frida / Objection",      level: 72, group: "Security" },
    { name: "HTTP Toolkit",           level: 75, group: "Security" }
  ],

  // Files shown in the Recycle Bin. Have fun with these.
  badCode: [
    { name: "model_final_v2_REAL.py", content: "# accuracy: 99.8% (on the training set)\nmodel.fit(X_train, y_train, epochs=1000)\nmodel.evaluate(X_train, y_train)  # why test on anything else?" },
    { name: "fix_everything.sh", content: "#!/bin/bash\n# It works on my machine\ngit add .\ngit commit -m \"fixed stuff\"\ngit push --force   # what could go wrong" },
    { name: "isEven.js", content: "// TODO: fix later\nfunction isEven(n) {\n  if (n === 0) return true;\n  if (n === 1) return false;\n  if (n === 2) return true;\n  if (n === 3) return false;\n  // ...I gave up at 4,000\n}" },
    { name: "regex_from_stackoverflow.txt", content: "/^(?:(?!\\b\\d{3}\\b)[\\w-])+(?<!_)$/\n\nNo idea what this does. Do not touch. It holds up production." }
  ]
};
