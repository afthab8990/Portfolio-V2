/* =========================================================
   Project content for project.html?p=<slug>.
   Order here = order of "Next project" links.

   images: src points to a local photo under ./images/projects/
   (free-to-use Unsplash photos). ratio: width / height of the frame.
   ========================================================= */
window.PROJECTS = [
    {
        slug: 'us-payroll',
        name: 'US Payroll Platform',
        type: 'Internal Tool',
        year: '2026',
        role: 'Junior Software Engineer · FinTech',
        stack: ['Python', 'FastAPI', 'React', 'Tailwind', 'Docker'],
        summary: 'Payday Payroll System is an internal tool that calculates paychecks for employees, clients and client-based projects, powered by a custom payroll engine built around the US tax system.',
        sections: [
            { title: 'The brief', text: 'Modernize a legacy US payroll management system used to calculate paychecks for employees, clients and client-based projects. It had to stay accurate against federal and state tax rules while giving payroll staff flexible templates for categorizing and quick setup.' },
            { title: 'The approach', text: 'Researched US tax calculation rules and implemented them in a custom payroll engine in Python and FastAPI. Built the React and Tailwind front-end around configurable templates so payroll specialists can categorize employees, clients and projects without changing code, and packaged the service with Docker.' },
            { title: 'The outcome', text: 'More accurate reports during payroll runs, validated together with QA, payroll specialists and product stakeholders to keep calculations aligned with US tax and payroll regulations.' },
        ],
        images: [
            { label: 'Payroll dashboard', ratio: '16/9', src: './images/projects/payroll-dashboard.jpg' },
            { label: 'Pay run reports', ratio: '4/5', src: './images/projects/payroll-reports.jpg' },
            { label: 'Template configuration', ratio: '4/5', src: './images/projects/payroll-templates.jpg' },
            { label: 'Payroll analytics', ratio: '21/9', src: './images/projects/payroll-analytics.jpg' },
        ],
    },
    {
        slug: 'project-manager',
        name: 'Project Manager',
        type: 'Web Platform',
        year: '2025',
        role: 'Full-Stack Developer',
        stack: ['Next.js', 'TypeScript', 'Express', 'Prisma', 'PostgreSQL', 'AWS Amplify'],
        summary: 'A full-stack team workspace for managing projects, tasks and time: leads assign and prioritize work while members track progress across boards, lists, tables and timelines.',
        sections: [
            { title: 'The brief', text: 'Give a team one place to plan work under a project: leads assign, organize and prioritize tasks, and members see what is theirs and track their work with time-cards.' },
            { title: 'The approach', text: 'Built a Next.js and TypeScript front-end with drag-and-drop board, list, table and Gantt timeline views, Redux state and AWS Amplify authentication. An Express + Prisma API on PostgreSQL models users, teams, projects, tasks, assignments, comments and file attachments.' },
            { title: 'The outcome', text: 'One workspace for planning, tracking and searching work — from priority queues (urgent through backlog) to team and user views, with charts and reports for project status.' },
        ],
        images: [
            { label: 'Sprint planning', ratio: '16/9', src: './images/projects/manager-planning.jpg' },
            { label: 'Task priorities', ratio: '1/1', src: './images/projects/manager-board.jpg' },
            { label: 'Team collaboration', ratio: '1/1', src: './images/projects/manager-team.jpg' },
            { label: 'Task board workspace', ratio: '21/9', src: './images/projects/manager-workspace.jpg' },
        ],
    },
    {
        slug: 'pdf-analyzer',
        name: 'PDF Analyzer Agent',
        type: 'AI Agent',
        year: '2025',
        role: 'Full-Stack Developer',
        stack: ['Python', 'FastAPI', 'LangChain', 'Pinecone', 'Gemini', 'React'],
        summary: 'An AI question-answering agent over uploaded PDFs: documents are indexed for semantic search, chat history keeps conversations coherent, and out-of-document questions fall back to live web search.',
        sections: [
            { title: 'The brief', text: 'Ask questions of a stack of PDFs and get answers grounded in the documents, while keeping chat history so follow-up questions still make sense.' },
            { title: 'The approach', text: 'PyPDFLoader splits uploaded PDFs into chunks that are embedded and indexed in Pinecone. FastAPI and LangChain retrieve the relevant passages and pass them to Gemini 2.0 Flash, with a zero-shot agent routing out-of-context queries to DuckDuckGo web search. A React chat app talks to the API.' },
            { title: 'The outcome', text: 'A reusable document assistant for PDF analysis, resume screening and website chatbots — answering from source material when it exists and falling back to the web when it does not.' },
        ],
        images: [
            { label: 'AI retrieval concept', ratio: '16/9', src: './images/projects/pdf-ai-cubes.jpg' },
            { label: 'Semantic network', ratio: '4/5', src: './images/projects/pdf-network.jpg' },
            { label: 'Connecting the pieces', ratio: '4/5', src: './images/projects/pdf-retrieval.jpg' },
            { label: 'Agent routing', ratio: '21/9', src: './images/projects/pdf-schematic.jpg' },
        ],
    },
    {
        slug: 'algorithm-visualizer',
        name: 'Algorithm Visualizer',
        type: 'Web App',
        year: '2025',
        role: 'Full-Stack Developer',
        stack: ['React', 'JavaScript', 'Vite', 'CSS'],
        summary: 'Three sorting algorithms — Bubble, Selection and Quick Sort — animated side by side so every comparison, swap and pivot is visible step by step.',
        sections: [
            { title: 'The brief', text: 'Sorting algorithms are easier to understand when you can watch them work. Build a small, playful tool that shows how basic sorts move data around instead of only reading about them in code.' },
            { title: 'The approach', text: 'Built with React and Vite as three independent visualizers (Bubble, Selection and Quick Sort). Each component generates a random array with adjustable size, then async step loops drive state updates and highlight active comparisons, minimums or pivots while sorting.' },
            { title: 'The outcome', text: 'A hands-on learning toy with animated bars, color-coded highlights and a reset button — making the differences between algorithms visible at a glance.' },
        ],
        images: [
            { label: 'Algorithm code', ratio: '16/9', src: './images/projects/algo-code.jpg' },
            { label: 'Sorting in motion', ratio: '21/9', src: './images/projects/algo-monitor.jpg' },
            { label: 'Step-by-step logic', ratio: '4/5', src: './images/projects/algo-syntax.jpg' },
        ],
    },
    {
        slug: 'id-card-generator',
        name: 'ID Card Generator',
        type: 'Web App',
        year: '2023',
        role: 'Full-Stack Developer',
        stack: ['JavaScript', 'HTML', 'CSS'],
        summary: 'A browser tool for creating professional digital ID cards with editable details, photo placement and selectable layouts for organizations and events.',
        sections: [
            { title: 'The brief', text: 'Events and organizations need ID cards quickly, without opening a design program for every attendee or employee.' },
            { title: 'The approach', text: 'A form-driven card builder: enter the details, add a photo, choose a layout and see the card update live in the browser, ready to save or print.' },
            { title: 'The outcome', text: 'A lightweight, self-contained utility for turning attendee or staff details into consistent, professional-looking cards in one sitting.' },
        ],
        images: [
            { label: 'Identity documents', ratio: '16/9', src: './images/projects/idcard-document.jpg' },
            { label: 'Access badge', ratio: '4/5', src: './images/projects/idcard-badge.jpg' },
            { label: 'Photo layout', ratio: '4/5', src: './images/projects/idcard-portrait.jpg' },
        ],
    },
];
