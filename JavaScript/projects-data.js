/* =========================================================
   Project content for project.html?p=<slug>.
   Everything below is PLACEHOLDER copy: replace freely.
   Order here = order of "Next project" links.

   images: each entry draws a themed placeholder box. When you have real
   pictures, add  src: './images/your-file.jpg'  and it will be used instead.
   ratio: width / height of the box (e.g. '16/9', '4/5', '1/1').
   ========================================================= */
window.PROJECTS = [
    {
        slug: 'us-payroll',
        name: 'US Payroll Platform',
        type: 'Internal Tool',
        year: '2026',
        role: 'Junior Software Engineer · FinTech',
        stack: ['Python', 'FastAPI', 'React', 'Tailwind', 'Docker'],
        summary: 'An internal payroll platform that calculates paychecks for employees, clients and client-based projects, using a custom payroll engine built around the US tax system.',
        sections: [
            { title: 'The brief', text: 'Modernize a legacy US payroll system: calculate paychecks for employees, clients and client-based projects, and stay compliant with federal and state payroll regulations.' },
            { title: 'The approach', text: 'Researched US tax calculation rules and implemented them in a custom payroll engine (Python, FastAPI), with a React and Tailwind front-end and customizable templates for categorizing and quick setup.' },
            { title: 'The outcome', text: 'More accurate reports during payroll runs, checked together with QA, payroll specialists and product stakeholders. (Placeholder: add a measurable result here.)' },
        ],
        images: [
            { label: 'Dashboard overview', ratio: '16/9' },
            { label: 'Pay run preview', ratio: '4/5' },
            { label: 'Template editor', ratio: '4/5' },
            { label: 'Reports', ratio: '21/9' },
        ],
    },
    {
        slug: 'project-manager',
        name: 'Project Manager',
        type: 'Web Platform',
        year: '2024',
        role: 'Full-Stack Developer',
        stack: ['Next.js', 'PostgreSQL', 'Tailwind'],
        summary: 'A platform for managing a team under a project. Leads assign and prioritize tasks while members track their work with time-cards.',
        sections: [
            { title: 'The brief', text: 'Placeholder: a lightweight way for small teams to plan work and log time without the weight of an enterprise tool.' },
            { title: 'The approach', text: 'Placeholder: a Next.js app backed by PostgreSQL, with role-based views for leads and members and a fast keyboard-first task board.' },
            { title: 'The outcome', text: 'Placeholder: one board for planning, one sheet for time, and reports that write themselves.' },
        ],
        images: [
            { label: 'Task board', ratio: '16/9' },
            { label: 'Time-card', ratio: '1/1' },
            { label: 'Team view', ratio: '1/1' },
        ],
    },
    {
        slug: 'pdf-analyzer',
        name: 'PDF Analyzer Agent',
        type: 'AI Agent',
        year: '2024',
        role: 'Developer',
        stack: ['Python', 'LangChain', 'Pinecone', 'FastAPI'],
        summary: 'Stores PDFs and uses them as context to answer questions, keeping chat history for continuity. Built for document analysis, resume screening and website chatbots.',
        sections: [
            { title: 'The brief', text: 'Placeholder: ask questions of a pile of documents and get answers that point back to the source.' },
            { title: 'The approach', text: 'Placeholder: documents are chunked and embedded into Pinecone; LangChain retrieves the relevant passages and keeps conversation history.' },
            { title: 'The outcome', text: 'Placeholder: a reusable agent that plugs into screening flows and site chatbots.' },
        ],
        images: [
            { label: 'Chat interface', ratio: '16/9' },
            { label: 'Source citations', ratio: '4/5' },
            { label: 'Upload flow', ratio: '4/5' },
        ],
    },
    {
        slug: 'algorithm-visualizer',
        name: 'Algorithm Visualizer',
        type: 'Web App',
        year: '2023',
        role: 'Developer & Designer',
        stack: ['JavaScript', 'HTML', 'CSS'],
        summary: 'An interactive web app that visually demonstrates basic sorting algorithms, making it easier to learn, compare and understand sorting logic step by step.',
        sections: [
            { title: 'The brief', text: 'Placeholder: make sorting algorithms something you can watch, not just read.' },
            { title: 'The approach', text: 'Placeholder: each algorithm emits its steps, and the UI plays them back with speed control and side-by-side comparison.' },
            { title: 'The outcome', text: 'Placeholder: a small teaching tool that makes the difference between O(n²) and O(n log n) obvious at a glance.' },
        ],
        images: [
            { label: 'Bars in motion', ratio: '16/9' },
            { label: 'Comparison mode', ratio: '21/9' },
        ],
    },
    {
        slug: 'id-card-generator',
        name: 'ID Card Generator',
        type: 'Web App',
        year: '2023',
        role: 'Developer & Designer',
        stack: ['JavaScript', 'HTML', 'CSS'],
        summary: 'Creates professional digital ID cards with customizable details, photos and layouts, for quick generation at organizations or events.',
        sections: [
            { title: 'The brief', text: 'Placeholder: print-ready ID cards for an event, without opening a design tool.' },
            { title: 'The approach', text: 'Placeholder: a form-driven layout engine with templates, photo cropping and export.' },
            { title: 'The outcome', text: 'Placeholder: cards for a whole event generated in one sitting.' },
        ],
        images: [
            { label: 'Card templates', ratio: '16/9' },
            { label: 'Front', ratio: '4/5' },
            { label: 'Back', ratio: '4/5' },
        ],
    },
    {
        slug: 'minecraft-mods',
        name: 'Minecraft Mods',
        type: 'Game Mods',
        year: 'Ongoing',
        role: 'Modder',
        stack: ['Java'],
        summary: "Experimenting with new ways to play: tinkering with Minecraft's systems to try out fresh mechanics, items and twists that make a familiar world feel new again.",
        sections: [
            { title: 'The idea', text: 'Placeholder: small experiments that change how a familiar world plays.' },
            { title: 'The approach', text: 'Placeholder: Java mods that add items, mechanics and twists, tested in short play sessions.' },
            { title: 'What I learned', text: "Placeholder: reading a large codebase and bending it without breaking it." },
        ],
        images: [
            { label: 'New items', ratio: '16/9' },
            { label: 'Mechanic test', ratio: '1/1' },
            { label: 'World tweak', ratio: '1/1' },
        ],
    },
];
