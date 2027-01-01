/* =========================================================
   Project content for project.html?p=<slug>.
   Order here = order of "Next project" links.

   images: src points to a screenshot under ./images/projects/.
   ratio: width / height of the frame. Leave images empty for
   internal tools that can't be shown; the page then skips them.
   ========================================================= */
window.PROJECTS = [
    {
        slug: 'us-payroll',
        name: 'Payroll Platform',
        type: 'Internal Tool',
        year: '2026',
        role: 'Software Engineer',
        stack: ['Python', 'FastAPI', 'React', 'Tailwind', 'Docker'],
        summary: 'An internal payroll tool that calculates pay across different employee and project categories, powered by a custom rules-based calculation engine.',
        sections: [
            { title: 'The brief', text: 'Modernize a legacy payroll system so pay calculations stay accurate against tax rules, while giving staff flexible templates for categorizing and quick setup.' },
            { title: 'The approach', text: 'Implemented the tax and pay calculation rules in a custom engine built with Python and FastAPI. Built a React and Tailwind front-end around configurable templates so categories can be managed without code changes, and packaged the service with Docker.' },
            { title: 'The outcome', text: 'More accurate and consistent reports during pay runs, validated together with QA and domain specialists.' },
        ],
        images: [],
    },
    {
        slug: 'project-manager',
        name: 'Project Manager',
        type: 'Web Platform',
        year: '2025',
        stack: ['Next.js', 'TypeScript', 'Express', 'Prisma', 'PostgreSQL', 'AWS Amplify'],
        summary: 'A full-stack team workspace for managing projects, tasks and time: leads assign and prioritize work while members track progress across boards, lists, tables and timelines.',
        sections: [
            { title: 'The brief', text: 'Give a team one place to plan work under a project: leads assign, organize and prioritize tasks, and members see what is theirs and track their work with time-cards.' },
            { title: 'The approach', text: 'Built a Next.js and TypeScript front-end with drag-and-drop board, list, table and Gantt timeline views, Redux state and AWS Amplify authentication. An Express + Prisma API on PostgreSQL models users, teams, projects, tasks, assignments, comments and file attachments.' },
            { title: 'The outcome', text: 'One workspace for planning, tracking and searching work — from priority queues (urgent through backlog) to team and user views, with charts and reports for project status.' },
        ],
        images: [
            { label: 'Dashboard', ratio: '16/9', src: './images/projects/pm-home.jpg' },
            { label: 'Kanban board', ratio: '16/9', src: './images/projects/pm-board.jpg' },
            { label: 'Projects timeline', ratio: '16/9', src: './images/projects/pm-timeline.jpg' },
            { label: 'List view, dark mode', ratio: '16/9', src: './images/projects/pm-dark-list.jpg' },
        ],
    },
    {
        slug: 'pdf-analyzer',
        name: 'PDF Analyzer Agent',
        type: 'Internal Tool',
        year: '2025',
        role: 'Full-Stack Developer',
        stack: ['Python', 'FastAPI', 'LangChain', 'Vector DB', 'LLM', 'React'],
        summary: 'An AI question-answering agent over uploaded PDFs: documents are indexed for semantic search, chat history keeps conversations coherent, and out-of-document questions fall back to web search.',
        sections: [
            { title: 'The brief', text: 'Ask questions of a stack of documents and get answers grounded in them, while keeping chat history so follow-up questions still make sense.' },
            { title: 'The approach', text: 'Uploaded PDFs are split into chunks, embedded and indexed in a vector database. A FastAPI and LangChain service retrieves the relevant passages and passes them to an LLM, with an agent routing out-of-context queries to web search. A React chat app talks to the API.' },
            { title: 'The outcome', text: 'A reusable internal document assistant that answers from source material when it exists and falls back to the web when it does not.' },
        ],
        images: [],
    },
    {
        slug: 'algorithm-visualizer',
        name: 'Algorithm Visualizer',
        type: 'Web App',
        year: '2025',
        stack: ['React', 'JavaScript', 'Vite', 'CSS'],
        summary: 'Three sorting algorithms — Bubble, Selection and Quick Sort — animated side by side so every comparison, swap and pivot is visible step by step.',
        sections: [
            { title: 'The brief', text: 'Sorting algorithms are easier to understand when you can watch them work. Build a small, playful tool that shows how basic sorts move data around instead of only reading about them in code.' },
            { title: 'The approach', text: 'Built with React and Vite as three independent visualizers (Bubble, Selection and Quick Sort). Each component generates a random array with adjustable size, then async step loops drive state updates and highlight active comparisons, minimums or pivots while sorting.' },
            { title: 'The outcome', text: 'A hands-on learning toy with animated bars, color-coded highlights and a reset button — making the differences between algorithms visible at a glance.' },
        ],
        images: [
            { label: 'Bubble Sort mid-pass', ratio: '16/9', src: './images/projects/algo-bubble.jpg' },
            { label: 'Quick Sort partitioning', ratio: '21/9', src: './images/projects/algo-quick.jpg' },
            { label: 'Selection Sort', ratio: '21/9', src: './images/projects/algo-selection.jpg' },
        ],
    },
    {
        slug: 'id-card-generator',
        name: 'ID Card Generator',
        type: 'Internal Tool',
        year: '2023',
        role: 'Full-Stack Developer',
        stack: ['JavaScript', 'HTML', 'CSS'],
        summary: 'A browser tool for creating digital ID cards with editable details, photo placement and selectable layouts.',
        sections: [
            { title: 'The brief', text: 'ID cards were needed quickly and consistently, without opening a design program for every card.' },
            { title: 'The approach', text: 'A form-driven card builder: enter the details, add a photo, choose a layout and see the card update live in the browser, ready to save or print.' },
            { title: 'The outcome', text: 'A lightweight, self-contained utility for turning a list of details into consistent, professional-looking cards in one sitting.' },
        ],
        images: [],
    },
    {
        slug: 'blender',
        name: 'Blender',
        type: '3D & Animation',
        year: '2021–2023',
        role: '3D Art & Side Projects',
        stack: ['Blender', '3D Modeling', 'Lighting', 'Rendering', 'Animation'],
        summary: 'A personal collection of 3D renders and animations made in Blender — nine stills and two short animations exploring modeling, lighting and composition.',
        sections: [
            { title: 'The collection', text: 'A set of favorite renders from my Blender work between 2021 and 2023: individual stills alongside two short rendered animations, collected together in one gallery.' },
            { title: 'The craft', text: 'Each piece is built, lit and rendered in Blender, from 16:9 widescreen scenes to square character and object studies. The two MP4s show scenes in motion.' },
            { title: 'Why it matters', text: '3D is where the visual-design side of my work meets technical patience — composition, materials and lighting all have to line up before a render is ready.' },
        ],
        images: [
            { label: "inkrit'23", ratio: '16/9', src: "./images/projects/blender/inkrit'23.mp4" },
            { label: 'All According to Plan', ratio: '16/9', src: './images/projects/blender/All%20according%20to%20plan.png' },
            { label: 'Knight of Gotham', ratio: '1/1', src: './images/projects/blender/Knight%20of%20Gotham.png' },
            { label: 'Sunset Camaro', ratio: '16/9', src: './images/projects/blender/Sunset%20Camaro.png' },
            { label: 'Solitude', ratio: '16/9', src: './images/projects/blender/Solitude.png' },
            { label: 'Shogun Showdown', ratio: '1/1', src: './images/projects/blender/Shogun%20Showdown.png' },
            { label: 'Hallway', ratio: '16/9', src: './images/projects/blender/Hallway.png' },
            { label: 'Minima', ratio: '1/1', src: './images/projects/blender/Minima.png' },
            { label: 'Sparta', ratio: '1/1', src: './images/projects/blender/Sparta.png' },
            { label: 'TCM-600', ratio: '1/1', src: './images/projects/blender/TCM-600.jpg' },
            { label: 'Babayaga', ratio: '16/9', src: './images/projects/blender/Babayaga.mp4' },
        ],
    },
];
