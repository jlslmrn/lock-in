type Phase = {
  title: string;
  kind: "track" | "checkpoint" | "search" | "finish";
  summary: string;
  nextRep: string;
  optional?: true;
  milestone?: string;
  groups?: { title: string; items: string[] }[];
};

export const roadmap: Phase[] = [
  {
    title: "Associate Python Developer",
    kind: "track",
    summary: "Take your JavaScript and TypeScript skills into Python. Build an API script you can write from scratch.",
    nextRep: "open Python and do one damn exercise",
    milestone: "Write a Python script that calls an external API, validates JSON, handles errors, and saves results. Then rebuild it independently.",
    groups: [{
      title: "Python foundations",
      items: [
        "Introduction to Python for Developers",
        "Intermediate Python for Developers",
        "Python Toolbox",
        "Data Types in Python",
        "Introduction to Object-Oriented Programming in Python",
        "Review dates, regex, shell, context managers, and decorators as needed. Finish these if you want the full track credential.",
      ],
    }],
  },
  {
    title: "Associate AI Engineer for Developers",
    kind: "track",
    summary: "Learn the core tools for building AI applications and putting them to work in your own automation.",
    nextRep: "run one API call and inspect the damn response",
    milestone: "Upgrade your job finder with structured LLM outputs, semantic matching, validation, and retries. Measure the results and prototype retrieval over a small document collection.",
    groups: [{
      title: "Core courses",
      items: [
        "Working with the OpenAI API",
        "Prompt Engineering with the OpenAI API",
        "Working with Hugging Face",
        "LLMOps Concepts",
        "Working with the OpenAI Responses API",
        "Introduction to Embeddings with the OpenAI API",
        "Building AI Applications with Pinecone",
        "Software Engineering Principles in Python",
        "Developing LLM Applications with LangChain",
        "Introduction to Model Context Protocol (MCP)",
      ],
    }],
  },
  {
    title: "Forward Deployed Engineer",
    kind: "track",
    summary: "Build and deploy an operations copilot around a real business workflow.",
    nextRep: "pick one copilot workflow and get it running",
    milestone: "Deploy a business operations copilot with synthetic or authorized data, RAG, tool calling, authentication, human approval for writes, evaluation, and monitoring.",
    groups: [{
      title: "Specialization",
      items: [
        "Credit or review the OpenAI API, prompt engineering, Python software engineering, Responses API, LLMOps, and MCP courses from the previous track.",
        "AI Safety and Ethics",
        "LLM Application Fundamentals with LangChain",
        "LLM Application Evaluation with LangSmith",
        "Retrieval-Augmented Generation with LangChain",
        "LLM Tool Use with LangChain",
        "Agentic Systems with LangGraph",
        "Review Introduction to Git and Intermediate Git. Complete them if your credential requires it.",
        "Introduction to FastAPI",
        "Deploying AI into Production with FastAPI",
        "Communicating Data Insights",
        "If a course is out of reach, use official LangChain or LangGraph docs and independent work to cover the topic.",
      ],
    }],
  },
  {
    title: "AI Engineering with LangChain",
    kind: "track",
    optional: true,
    summary: "Go deeper on agents and retrieval, then tighten up the copilot you already built.",
    nextRep: "run an eval and fix one shitty result",
    milestone: "Improve the copilot’s evaluation dataset, retrieval quality, and failure handling. Measure cost and latency.",
    groups: [{
      title: "LangChain specialization",
      items: [
        "Prompt Engineering with LangChain",
        "Fill gaps in application fundamentals, evaluation, RAG, tool use, and agentic systems from the previous track.",
      ],
    }],
  },
  {
    title: "Final training checkpoint",
    kind: "checkpoint",
    summary: "Get both projects ready to demo and practice explaining how they work.",
    nextRep: "open your portfolio and fix the first thing you’d hate to demo",
    groups: [{
      title: "Ready to apply",
      items: [
        "Polish both project demos, architecture, READMEs, tests, evaluation results, and cost and latency measurements.",
        "Practice explaining system design, RAG, tool calling, security, API reliability, and trade-offs without AI assistance.",
        "Fill gaps in Docker, CI/CD, deployment, observability, secrets, queues, and human-in-the-loop workflows.",
        "Optional: prepare for the AI Engineer for Developers Associate Certification as a separate assessment.",
      ],
    }],
  },
  {
    title: "Begin Job Search",
    kind: "search",
    summary: "Get your work in front of hiring teams. Lead with an AI application you can demo and explain yourself.",
    nextRep: "send one damn application you’d actually want a reply to",
    groups: [
      {
        title: "Apply to these roles first",
        items: [
          "AI Automation Engineer / Developer",
          "AI Integration Engineer",
          "Applied AI Engineer / AI Application Engineer",
          "AI Software Engineer / Full-Stack AI Engineer",
          "AI Implementation Engineer",
        ],
      },
      {
        title: "Expand as your portfolio grows",
        items: [
          "Forward Deployed Engineer (remote-compatible)",
          "AI Solutions Engineer",
          "Agentic AI Engineer / LLM Engineer (application-focused)",
          "AI Evaluation / Reliability Engineer (entry or associate level)",
          "LLMOps Engineer (stretch, based on your infrastructure experience)",
        ],
      },
      {
        title: "Application routine",
        items: [
          "Update your resume, LinkedIn, and portfolio with completed training and measurable work.",
          "Add target titles to your job finder. Check LinkedIn, JobStreet, OnlineJobs.ph, Wellfound, Upwork, and company career pages.",
          "Look for Philippines-eligible remote roles. Prioritize async, output-based work without time trackers.",
          "Aim for 15–25 tailored applications per week. Track replies, interviews, and skill gaps.",
          "Review results weekly. Adjust your study plan based on job requirements and interview feedback.",
        ],
      },
    ],
  },
  {
    title: "Job Found",
    kind: "finish",
    summary: "Keep applying and following up. When you land the role, make it official here.",
    nextRep: "follow up on one application or send a new one",
  },
];
