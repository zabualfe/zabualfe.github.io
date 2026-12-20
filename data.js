/**
 * All portfolio content lives here. app.js renders the page from it.
 *
 * Rows (experience, education, projects) open to show `bullets` when clicked.
 * Each row has a stable `id`, so zabualfe.github.io/#roblox-community opens that row.
 * Logos are paths under project-assets/. Projects use a short `glyph` instead.
 * Tech icons live in project-assets/tech/ and are tinted with CSS.
 */

const PORTFOLIO = {
  person: {
    name: "Zayd Abualfellat",
    first: "Zayd",
    last: "Abualfellat",
    linkedin: "https://www.linkedin.com/in/zabualfe/",
    github: "https://github.com/zabualfe",
    resume: "Resume.pdf",
  },

  experience: [
    {
      id: "capital-one",
      title: "Associate Software Engineer",
      org: "Capital One",
      logo: "project-assets/company-logos/capital_one.svg",
      dates: "Feb 2026 — Now",
      summary:
        "Participating in Capital One’s Technology Development Program (TDP) to build and scale new features for Capital One’s products",
      bullets: [
        "Building and scaling new features for Capital One’s products in the Technology Development Program",
      ],
    },
    {
      id: "msu-learning-assistant",
      title: "Undergraduate Learners Assistant",
      org: "Michigan State University",
      logo: "project-assets/company-logos/michigan_state_university.svg",
      dates: "Jan 2023 — Apr 2024",
      summary:
        "Mentored students in C++ and software design, providing support that strengthened their coding skills and understanding of key concepts",
      bullets: [
        "Mentored over 500 undergraduate students by delivering hands-on code reviews, debugging support, and conceptual guidance on object-oriented programming principles",
        "Led structured lab sessions and individualized assistance to reinforce core topics such as memory management, inheritance hierarchies, and modular function design",
        "Elevated student comprehension and code quality by clarifying complex language features and guiding effective software design practices",
      ],
    },
    {
      id: "roblox-community",
      title: "Community Manager Intern",
      org: "Roblox",
      logo: "project-assets/company-logos/roblox.svg",
      dates: "May 2023 — Aug 2023",
      summary:
        "Worked with international teams and creators to improve development and expand creator engagement on Roblox",
      bullets: [
        "Directed the creation of the Connect Hub to facilitate networking among 100,000+ creators for the Connect 2023 event, executing weekly sprints and QA testing, resulting in a 20% increase in event participation",
        "Identified gaps in creator education across regions and launched a multilingual training program focused on game development fundamentals, piloting it in the Portuguese developer community and generating 20+ valid submissions in the first week",
      ],
    },
    {
      id: "roblox-accelerator",
      title: "Summer Accelerator Intern",
      org: "Roblox",
      logo: "project-assets/company-logos/roblox.svg",
      dates: "May 2022 — Jul 2022",
      summary:
        "Engineered a 0 to 1 multiplayer experience with a small team in 12 weeks, building scalable systems and improving performance",
      bullets: [
        "Engineered both frontend and backend systems in Lua to support a multiplayer gameplay prototype, improving real-time responsiveness and overall server performance",
        "Partnered with a 5-person team to architect, implement, and debug modular systems, ensuring scalable client-server communication and feature extensibility",
        "Delivered a fully functional multiplayer prototype within aggressive deadlines, establishing a foundation for future iteration and external community testing",
      ],
    },
  ],

  education: [
    {
      id: "georgia-tech",
      title: "M.S. Computer Science",
      org: "Georgia Institute of Technology",
      logo: "project-assets/company-logos/georgia_tech.svg",
      dates: "2027 — 2029",
      summary: "Spring 2027 start",
    },
    {
      id: "michigan-state",
      title: "B.S. Computer Science",
      org: "Michigan State University",
      logo: "project-assets/company-logos/michigan_state_university.svg",
      dates: "2022 — 2025",
      summary: "",
      courses: [
        "Data Structures & Algorithms",
        "Full-Stack Web Development",
        "Machine Learning",
        "Database Systems",
        "Operating Systems",
        "Object-Oriented Design",
        "Calculus I–III",
        "Statistics",
      ],
    },
  ],

  // Icons: project-assets/tech/<icon>.svg
  tech: [
    {
      group: "Languages",
      items: [
        ["Python", "python"], ["Java", "java"], ["C/C++", "cplusplus"], ["TypeScript", "typescript"], ["JavaScript", "javascript"],
        ["Lua", "lua"], ["SQL", "sql"], ["HTML", "html"], ["CSS", "css"], ["XML", "xml"],
      ],
    },
    {
      group: "Frameworks",
      items: [["React", "react"], ["Flask", "flask"], ["Django", "django"], ["LangChain", "langchain"]],
    },
    {
      group: "Cloud",
      items: [["AWS", "aws"], ["Google Cloud", "googlecloud"], ["Azure", "azure"]],
    },
    {
      group: "Tools",
      items: [
        ["Git", "git"], ["GitHub", "github"], ["Docker", "docker"], ["Linux", "linux"],
        ["Postman", "postman"], ["Jira", "jira"], ["MongoDB", "mongodb"],
      ],
    },
  ],

  projects: [
    {
      id: "semantic-search",
      glyph: "{ }",
      title: "Semantic Search for Code Assets",
      org: "Amazon capstone",
      dates: "Jan 2025 — May 2025",
      summary: "Natural-language discovery for code and architecture assets with LLMs and OpenSearch.",
      bullets: [
        "Constructed a pipeline to parse and extract metadata from 1,500+ code assets (Python, JavaScript, C++), enabling semantic indexing for large-scale technical documentation",
        "Engineered vector embedding workflows using Amazon Bedrock and custom models, optimizing searchable representations of code and architecture",
        "Deployed a cloud-native search platform (OpenSearch, Lambda, S3) with LLM-backed retrieval, improving code discovery accuracy by 85% and reducing latency",
      ],
    },
    {
      id: "recipe-sourcing",
      glyph: "AI",
      title: "AI-Powered Recipe Sourcing Tool",
      org: "Course project",
      dates: "May 2025 — Jun 2025",
      summary: "LLM-backed recipe retrieval over 100+ indexed recipes, paired with Kroger API pricing and product links.",
      bullets: [
        "Built an end-to-end semantic search platform with Ollama (Llama3) and ChromaDB, indexing 100+ recipes for natural-language queries and precise retrieval",
        "Integrated the Kroger API in Python with OAuth 2.0, request batching, and error recovery for real-time ingredient pricing, availability, and product links",
        "Shipped concept to MVP across three agile sprints using a modular stack (Flask backend, LLM parsing, batch pipelines) and user feedback to prioritize live data and resilience",
      ],
    },
    {
      id: "park-assist",
      glyph: "P",
      title: "Active Park Assist System",
      org: "Course project",
      dates: "Aug 2024 — Nov 2024",
      summary: "Embedded APA spec, simulation, and HMI flows for assisted parking.",
      bullets: [
        "Wrote a UML-heavy SRS: use cases, states and the domain model",
        "Built a 3D prototype covering parallel, perpendicular and obstacle cases",
        "Modeled sensor, vehicle control and HMI logic in real time",
      ],
    },
    {
      id: "physics-engine",
      glyph: "2D",
      title: "2D Basketball Physics Engine",
      org: "Personal",
      dates: "Aug 2023 — Nov 2023",
      summary: "C++ physics, collisions, and scoring in a small playable prototype.",
      link: "https://github.com/zabualfe/2D-Basketball-Physics-Engine",
      bullets: [
        "Custom motion and collision in C++",
        "Scoring loop tied to physics events",
        "Playable 2D prototype",
      ],
    },
  ],

  talks: [
    { title: "Why Adding Accessibility Is Impactful to the User Experience", event: "RDC24", youtube: "_4h7SzlhhRU" },
    { title: "Introduction to Programming", event: "Roblox Global Developer Challenge", youtube: "cvUSE2Q0hcw" },
    { title: "Designing for Accessibility", event: "Panel", youtube: "K1pEI6LVJJA" },
  ],
};
