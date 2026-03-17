// Navigation logic
function navigateTo(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        setTimeout(() => {
            if(!page.classList.contains('active')) {
                page.classList.add('hidden');
            }
        }, 300);
    });

    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
        page.classList.remove('active');
    });

    const targetPage = document.getElementById(pageId);
    targetPage.classList.remove('hidden');
    setTimeout(() => {
        targetPage.classList.add('active');
    }, 10);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Career Database and Rules
const CAREERS = {
    data_scientist: {
        id: 'data_scientist',
        title: 'Data Scientist',
        salary: '₹6L – ₹20L',
        skills: [
            { name: 'Python', icon: 'fa-brands fa-python' },
            { name: 'Statistics', icon: 'fa-solid fa-chart-bar' },
            { name: 'Machine Learning', icon: 'fa-solid fa-robot' },
            { name: 'SQL', icon: 'fa-solid fa-database' }
        ],
        roadmap: [
            { level: 'Beginner', items: ['Python Basics', 'Statistics Fundamentals'] },
            { level: 'Intermediate', items: ['Machine Learning Algorithms', 'Data Analysis & Visualization'] },
            { level: 'Advanced', items: ['Deep Learning & Neural Networks', 'Real-world AI Projects'] }
        ]
    },
    web_developer: {
        id: 'web_developer',
        title: 'Web Developer',
        salary: '₹4L – ₹12L',
        skills: [
            { name: 'HTML', icon: 'fa-brands fa-html5' },
            { name: 'CSS', icon: 'fa-brands fa-css3-alt' },
            { name: 'JavaScript', icon: 'fa-brands fa-js' },
            { name: 'React', icon: 'fa-brands fa-react' }
        ],
        roadmap: [
            { level: 'Beginner', items: ['HTML & CSS Basics', 'Responsive Design'] },
            { level: 'Intermediate', items: ['JavaScript DOM Manipulation', 'Frontend Frameworks (React/Vue)'] },
            { level: 'Advanced', items: ['Backend Integration', 'Performance Optimization'] }
        ]
    },
    ui_ux_designer: {
        id: 'ui_ux_designer',
        title: 'UI/UX Designer',
        salary: '₹4L – ₹10L',
        skills: [
            { name: 'Figma', icon: 'fa-brands fa-figma' },
            { name: 'Design Principles', icon: 'fa-solid fa-pen-nib' },
            { name: 'UX Research', icon: 'fa-solid fa-magnifying-glass' },
            { name: 'Prototyping', icon: 'fa-solid fa-layer-group' }
        ],
        roadmap: [
            { level: 'Beginner', items: ['Color Theory & Typography', 'Wireframing'] },
            { level: 'Intermediate', items: ['High-Fidelity Prototyping', 'User Testing'] },
            { level: 'Advanced', items: ['Design Systems', 'Micro-Interactions'] }
        ]
    },
    cybersecurity_analyst: {
        id: 'cybersecurity_analyst',
        title: 'Cybersecurity Analyst',
        salary: '₹5L – ₹15L',
        skills: [
            { name: 'Networking', icon: 'fa-solid fa-network-wired' },
            { name: 'Security Principles', icon: 'fa-solid fa-shield-halved' },
            { name: 'Ethical Hacking', icon: 'fa-solid fa-user-secret' },
            { name: 'Linux', icon: 'fa-brands fa-linux' }
        ],
        roadmap: [
            { level: 'Beginner', items: ['Computer Networks', 'Operating Systems (Linux)'] },
            { level: 'Intermediate', items: ['Vulnerability Assessment', 'Cryptography Fundamentals'] },
            { level: 'Advanced', items: ['Penetration Testing', 'Incident Response'] }
        ]
    },
    software_developer: {
        id: 'software_developer',
        title: 'Software Developer',
        salary: '₹5L – ₹14L',
        skills: [
            { name: 'Java/Python', icon: 'fa-solid fa-code' },
            { name: 'Data Structures', icon: 'fa-solid fa-diagram-project' },
            { name: 'Algorithms', icon: 'fa-solid fa-gears' },
            { name: 'Git', icon: 'fa-brands fa-git-alt' }
        ],
        roadmap: [
            { level: 'Beginner', items: ['Programming Basics', 'Data Structures & Algorithms'] },
            { level: 'Intermediate', items: ['Object-Oriented Programming', 'Version Control'] },
            { level: 'Advanced', items: ['System Design', 'Cloud Computing'] }
        ]
    }
};

// local prediction logic moved to backend

// Loading Text Animations
const loadingMessages = [
    "Analyzing Skills...",
    "Processing Interests...",
    "Matching with Industry Trends...",
    "Generating Career Prediction..."
];

async function handlePredict(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const skills = formData.getAll('skills');
    const interests = formData.getAll('interests');

    const overlay = document.getElementById('loading-overlay');
    const loadingText = document.getElementById('loading-text');
    overlay.classList.remove('hidden');

    let msgIndex = 0;
    loadingText.textContent = loadingMessages[0];
    const msgInterval = setInterval(() => {
        msgIndex++;
        if (msgIndex < loadingMessages.length) {
            loadingText.textContent = loadingMessages[msgIndex];
        } else {
            loadingText.textContent = "Finalizing Results...";
        }
    }, 700);

    try {
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ skills, interests })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const careerId = data.career;
        const confidence = data.confidence;
        const career = CAREERS[careerId] || CAREERS['software_developer']; // Fallback if ID mismatch

        // Hold the loading screen slightly so the UI animation looks good
        setTimeout(() => {
            clearInterval(msgInterval);
            overlay.classList.add('hidden');
            populateResult(career, confidence);
            navigateTo('result-page');
        }, 1500);

    } catch (error) {
        console.error("Prediction Error:", error);
        clearInterval(msgInterval);
        overlay.classList.add('hidden');
        alert("Unable to reach prediction server. Make sure the Flask backend is running.");
    }
}

function populateResult(career, confidence) {
    document.getElementById('result-title').textContent = career.title;
    document.getElementById('result-match-text').textContent = `${confidence}% Match`;
    
    const confPercentEl = document.getElementById('result-confidence-percent');
    if (confPercentEl) confPercentEl.textContent = `${confidence}%`;
    
    const confFillEl = document.getElementById('result-confidence-fill');
    if (confFillEl) {
        confFillEl.style.width = '0%';
        setTimeout(() => {
            confFillEl.style.width = `${confidence}%`;
        }, 300);
    }
    
    document.getElementById('result-salary').textContent = `${career.salary} per year`;

    // Skills Injection
    const skillsContainer = document.getElementById('result-skills');
    if (skillsContainer) {
        skillsContainer.innerHTML = '';
        career.skills.forEach(skill => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.innerHTML = `<i class="${skill.icon}"></i> ${skill.name}`;
            skillsContainer.appendChild(span);
        });
    }

    // Roadmap Injection
    const roadmapContainer = document.getElementById('result-roadmap');
    if (roadmapContainer) {
        roadmapContainer.innerHTML = '';
        career.roadmap.forEach((stage, index) => {
            const item = document.createElement('div');
            item.className = 'timeline-item';
            
            const listItems = stage.items.map(i => `<li>${i}</li>`).join('');
            
            item.innerHTML = `
                <div class="timeline-marker level-${index + 1}"></div>
                <div class="timeline-content glassmorphism-inner">
                    <h4>${stage.level}</h4>
                    <ul>
                        ${listItems}
                    </ul>
                </div>
            `;
            roadmapContainer.appendChild(item);
        });
    }
}
