// Every fact here comes from Samanyu's resume, itch.io pages, GitHub or the supplied footage.
export const links = {
  email: 'guptasamanyu07@gmail.com',
  linkedin: 'https://www.linkedin.com/in/samanyu-gupta-9b6906237',
  github: 'https://github.com/Samanyu-G',
  itch: 'https://lazytaoist.itch.io',
  resume: '/Samanyu_Gupta_Resume.pdf',
}

export const projects = [
  {
    id: 'nativity',
    kicker: 'Web platform', theme: 'night', layout: 'center', short: 'Built and deployed end to end', highlight: '9 SQL migrations, row-level security on every table',
    world: 'Product',
    title: 'Nativity',
    tagline: 'A reels-style feed where you swipe through game trailers and tap to play.',
    cover: 'nativity',
    idea: 'New creators need somewhere to put HTML5 games in front of players. Nativity is a mobile-first platform built for that: creators upload a game, players swipe through trailers in a vertical feed and tap to play. It is being prepared for a public launch in India.',
    role: 'Built and deployed it end to end: the React front end, the Supabase backend, upload validation and the moderation tooling.',
    details: [
      'Supabase backend designed across 9 SQL migrations, with row-level security on every table.',
      'A ranked feed weighted by play rate and like rate, fed by view and play tracking.',
      'Anonymous guest accounts so players can start without signing up, plus per-user spam limits.',
      'Uploaded games run inside a script-only iframe sandbox; creator zips are validated in the browser before upload.',
      'Reporting, blocking, moderation and age/region gating for legal compliance.',
    ],
    stack: ['React', 'Vite', 'Supabase', 'PostgreSQL', 'Vercel'],
    links: [
      { label: 'Open live site', href: 'https://nativity-sable.vercel.app/' },
      { label: 'Source on GitHub', href: 'https://github.com/Samanyu-G/Outlook' },
    ],
  },
  {
    id: 'ciderlabs',
    kicker: 'Game jam · Unity', theme: 'amber', layout: 'right', short: 'Solo, in 72 hours', highlight: 'Mini Jam 198: Speed · 228 entries', note: 'Illustration of the core loop. Play the real game on itch.io.',
    world: 'Game',
    title: 'Ciderlabs Brewery',
    tagline: 'Harvest, brew, sell. Two minutes on the clock. Beat your own score.',
    cover: 'cider',
    idea: 'Made solo in 72 hours for Mini Jam 198: Speed (228 entries). The jam limitation was "There is no end", so instead of a finish line the game is a tight two-minute loop built for high-score replay.',
    role: 'Solo: game design, C# gameplay programming, level layout and the WebGL build.',
    details: [
      'Core loop: harvest apples, ferment them into cider, sell for coins, all before the 2:00 timer runs out.',
      'WASD movement, E to talk to NPCs, and stand-on markers for each action.',
      'Coins are the score, so every run is a speedrun of the same loop.',
      'Shipped as an HTML5 build, playable in the browser on itch.io.',
    ],
    stack: ['Unity', 'C#', 'WebGL', '2D'],
    links: [{ label: 'Play on itch.io', href: 'https://lazytaoist.itch.io/ciderlabs-brewery' }],
  },
  {
    id: 'detective-bingo',
    kicker: 'Game prototype · Unity', theme: 'noir', layout: 'left', short: 'Solo prototype', highlight: 'Casual bingo crossed with investigation systems',
    world: 'Game',
    title: 'Detective Bingo',
    tagline: 'A noir bingo prototype where every number is a clue.',
    cover: 'bingo',
    idea: 'What happens if you keep the calm, readable rhythm of casual bingo and wrap it in a mystery? Detective Bingo turns daubing numbers into collecting evidence and closing a case before time runs out.',
    role: 'Solo: designed and built the prototype in Unity, including the UI and progression.',
    details: [
      'Bingo board where marked numbers become evidence chips.',
      'An interrogation mini-game between rounds.',
      'Chip-based progression and timed investigation rounds.',
      'Noir UI and atmosphere, laid out for mobile play.',
    ],
    stack: ['Unity', 'C#', 'WebGL', 'Mobile UI'],
    links: [{ label: 'Play on itch.io', href: 'https://lazytaoist.itch.io/detective-bingo' }],
  },
  {
    id: 'dryrunai',
    kicker: 'Generative AI · Capstone', theme: 'paper', layout: 'center', short: 'Backend and testing, team of 4', highlight: '78-test Pytest suite',
    world: 'AI',
    title: 'DryRunAI',
    tagline: 'Test a product with simulated customers before you build it.',
    cover: 'dryrun',
    idea: 'A generative-AI product simulation. The platform generates footwear design variants, has simulated customer personas react to them, scores those reactions and ranks the variants. It is my capstone project, built by a team of four.',
    role: 'Backend integration, PostgreSQL persistence with SQLAlchemy, JWT/bcrypt authentication and PDF/CSV report generation (ReportLab) in the FastAPI service. I also wrote integration tests for the 78-test Pytest suite and the system-validation documentation.',
    details: [
      'Design variants generated with FastGAN.',
      'Customer personas simulated by a local Llama 3.1 8B model through Ollama.',
      'Persona feedback scored with RoBERTa sentiment analysis, then used to rank variants.',
      'Results exported as PDF and CSV reports.',
    ],
    stack: ['FastAPI', 'PostgreSQL', 'SQLAlchemy', 'PyTorch', 'Ollama', 'Pytest'],
    links: [],
  },
  {
    id: 'chatbuddy',
    kicker: 'AI · Desktop', theme: 'duo', short: 'Persona models and desktop app', highlight: 'Four fine-tuned GPT-2 personas',
    world: 'AI',
    title: 'AI ChatBuddy',
    tagline: 'Four fine-tuned personalities, fully offline, by text or voice.',
    cover: 'chat',
    idea: 'A multilingual desktop chatbot with four personalities (chef, teacher, actor and banker) that works without an internet connection, by text or voice.',
    role: 'Fine-tuned the persona models and built the desktop app.',
    details: [
      'Four GPT-2 persona models fine-tuned with the Hugging Face Trainer.',
      'Tkinter desktop app with offline text and voice chat (SpeechRecognition, pyttsx3).',
      'Language detection and translation, so you can talk to it in more than one language.',
      'Automatic dependency setup on first run.',
    ],
    stack: ['Python', 'PyTorch', 'Hugging Face', 'Tkinter'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/Samanyu-G/Hackathon-Chatbot' }],
  },
  {
    id: 'resume-analyzer',
    kicker: 'AI · Android', theme: 'duo', short: 'Solo', highlight: 'Gemini-powered resume review',
    world: 'AI',
    title: 'AI Resume Analyzer',
    tagline: 'An Android app that reads your resume like an interviewer would.',
    cover: 'android',
    idea: 'An Android app that uses the Gemini API to evaluate a resume against the candidate\'s experience level, suggest improvements and generate interview questions for a specific role.',
    role: 'Solo: built the app in Kotlin with Android Studio.',
    details: [
      'Evaluates resumes by experience level.',
      'Suggests concrete improvements.',
      'Generates role-specific interview questions.',
    ],
    stack: ['Kotlin', 'Android Studio', 'Gemini API'],
    links: [],
  },
]

export const reel = [
  {
    id: 'forest', src: '/media/forest.mp4', poster: '/media/forest.webp',
    title: 'Third-person camera study',
    note: 'A Cinemachine FreeLook camera orbiting through a forest scene put together from asset packs, with an animated deer and water.',
    tags: ['Cinemachine', 'Scene assembly', 'Lighting'],
  },
  {
    id: 'sumo', src: '/media/sumo.mp4', poster: '/media/sumo.webp',
    title: 'Arena: waves and power-ups',
    note: 'A SpawnManager sends enemies in waves onto a floating island. Grab a power-up and collisions knock enemies off the edge with extra force.',
    tags: ['Physics', 'Spawning', 'Power-ups'],
  },
  {
    id: 'city', src: '/media/city.mp4', poster: '/media/city.webp',
    title: 'Runner: jump, dodge, crash',
    note: 'A player controller with a tuned jump force and gravity modifier, animator-driven runs and jumps, obstacles and a game-over state.',
    tags: ['Player controller', 'Animator', 'Game state'],
  },
  {
    id: 'orbs', src: '/media/orbs.mp4', poster: '/media/orbs.webp',
    title: 'Space orb collector',
    note: 'A particle-trailed core gathers seven coloured orbs and the console counts each one: "Orb collected! Total: 6/7". The title screen is a web remake of this prototype.',
    tags: ['Particles', 'Collection loop'],
  },
]

export const itchGames = [
  { title: 'Ciderlabs Brewery', line: '2 minutes. Infinite speed. How fast can you brew?', genre: 'Arcade sim · jam game', href: 'https://lazytaoist.itch.io/ciderlabs-brewery' },
  { title: 'Detective Bingo', line: 'Solve clues. Mark bingo. Catch the culprit.', genre: 'Puzzle · mobile prototype', href: 'https://lazytaoist.itch.io/detective-bingo' },
  { title: 'Click Bait', line: 'Pick a difficulty and smash everything. Careful with the bombs.', genre: 'Low-poly arcade', href: 'https://lazytaoist.itch.io/click-bait' },
]

export const skills = [
  { cat: 'Game development', items: ['Unity 2D / 3D', 'WebGL builds', 'NavMesh AI', 'State machines', 'Cinemachine', 'Physics', 'Level design', 'Prototyping'] },
  { cat: 'Programming', items: ['C#', 'C++', 'C', 'Python', 'JavaScript', 'Kotlin', 'SQL'] },
  { cat: '3D & design', items: ['Blender modelling', 'Rigging & skinning', 'Materials & lighting', 'Figma', 'UI / UX'] },
  { cat: 'AI & machine learning', items: ['PyTorch', 'Hugging Face Transformers', 'GPT-2 fine-tuning', 'CNNs', 'Ollama', 'Gemini API'] },
  { cat: 'Web & applications', items: ['React', 'Vite', 'HTML / CSS', 'FastAPI', 'REST APIs', 'JWT auth', 'PostgreSQL', 'Supabase', 'Android'] },
  { cat: 'Tools', items: ['Git', 'GitHub', 'Vercel', 'Pytest', 'Android Studio', 'Unreal Engine (exploring)'] },
]

export const quests = [
  { title: 'Jam under the clock', body: 'Built Ciderlabs Brewery alone in 72 hours for Mini Jam 198: Speed, against 228 entries, and designed around a limitation instead of fighting it.' },
  { title: 'Vehicular network security', body: 'Co-authored a lightweight VANET framework combining authentication, rule-based intrusion detection and dynamic trust. Simulated on a Bengaluru road network; it reports 99.3% detection accuracy. Unpublished manuscript.' },
  { title: 'Crop disease from photos', body: 'Co-authored VGG-style CNN classifiers for potato leaf and vegetable disease, reaching 98.05% (3-class) and 92.71% (5-class) test accuracy. Unpublished manuscript.' },
  { title: 'Design thinking at IISc', body: 'A 7-day Design Thinking and Methodology course at the Indian Institute of Science, Bengaluru.' },
  { title: 'A browser that says no', body: 'Pyros is a distraction-free web browser for students, written in Python.', href: 'https://github.com/Samanyu-G/Pyros---Student-Broswer' },
  { title: 'Top-down Ninja Village', body: 'A top-down RPG prototype in Unity, with its source on GitHub.', href: 'https://github.com/Samanyu-G/Ninja_Top_Down_game' },
]
