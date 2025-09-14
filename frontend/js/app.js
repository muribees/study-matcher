// API Configuration
const API_URL = 'http://localhost:5000/api';

// Store current user (in real app, use proper auth)
let currentUser = null;

// Show/Hide Sections
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

// Navigation click handlers
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = link.getAttribute('href').substring(1);
        showSection(sectionId);
    });
});

// Registration Form Handler
document.getElementById('registrationForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);

    // Get subjects
    const subjects = [];
    document.querySelectorAll('input[name="subjects"]:checked').forEach(checkbox => {
        subjects.push(checkbox.value);
    });

    // Get availability
    const availability = [];
    document.querySelectorAll('input[name="availability"]:checked').forEach(checkbox => {
        availability.push(checkbox.value);
    });

    const userData = {
        name: formData.get('name'),
        email: formData.get('email'),
        grade: parseInt(formData.get('grade')),
        subjects: subjects,
        availability: availability,
        learning_style: formData.get('learning_style')
    };

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (data.success) {
            currentUser = data.user;
            showAlert('Registration successful! You can now find study matches.', 'success');
            showSection('find-matches');
            e.target.reset();
        } else {
            showAlert('Registration failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Network error. Please check your connection.', 'error');
    }
});

// Find Matches Function
async function findMatches() {
    if (!currentUser) {
        showAlert('Please register first!', 'error');
        showSection('register');
        return;
    }

    const subject = document.getElementById('matchSubject').value;
    if (!subject) {
        showAlert('Please select a subject', 'error');
        return;
    }

    const matchResults = document.getElementById('matchResults');
    matchResults.innerHTML = '<div class="loading"></div> Finding matches...';

    try {
        const response = await fetch(`${API_URL}/match`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: currentUser.id,
                subject: subject
            })
        });

        const data = await response.json();

        if (data.matches && data.matches.length > 0) {
            displayMatches(data.matches);
        } else {
            matchResults.innerHTML = '<p>No matches found. Try a different subject or check back later!</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        matchResults.innerHTML = '<p>Error finding matches. Please try again.</p>';
    }
}

// Display Matches
function displayMatches(matches) {
    const matchResults = document.getElementById('matchResults');

    let html = '<h3>Found ' + matches.length + ' potential study partners:</h3>';

    matches.forEach(match => {
        const user = match.user;
        html += `
            <div class="match-card">
                <div class="match-info">
                    <h3>${user.name}</h3>
                    <p>Grade ${user.grade} • ${user.learning_style} learner</p>
                    <p>Available: ${user.availability.slice(0, 3).join(', ')}${user.availability.length > 3 ? '...' : ''}</p>
                </div>
                <div class="match-score">${match.match_percentage}% Match</div>
            </div>
        `;
    });

    matchResults.innerHTML = html;

    // Add create group button
    if (matches.length > 0) {
        const createGroupBtn = document.createElement('button');
        createGroupBtn.className = 'btn btn-primary';
        createGroupBtn.style.marginTop = '1rem';
        createGroupBtn.textContent = 'Create Study Group with Top Matches';
        createGroupBtn.onclick = () => createGroupFromMatches(matches);
        matchResults.appendChild(createGroupBtn);
    }
}

// Create Group from Matches
async function createGroupFromMatches(matches) {
    const subject = document.getElementById('matchSubject').value;
    const topMatches = matches.slice(0, 3); // Get top 3 matches

    const groupData = {
        name: `${subject} Study Group`,
        subject: subject,
        members: [currentUser.name, ...topMatches.map(m => m.user.name)],
        meeting_time: 'TBD',
        location: 'School Library'
    };

    try {
        const response = await fetch(`${API_URL}/create-group`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(groupData)
        });

        const data = await response.json();

        if (data.success) {
            showAlert('Study group created successfully!', 'success');
            showSection('groups');
            loadGroups();
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Error creating group. Please try again.', 'error');
    }
}

// Load Study Groups
async function loadGroups() {
    const groupsList = document.getElementById('groupsList');
    groupsList.innerHTML = '<div class="loading"></div> Loading groups...';

    try {
        const response = await fetch(`${API_URL}/groups`);
        const groups = await response.json();

        if (groups.length > 0) {
            displayGroups(groups);
        } else {
            groupsList.innerHTML = '<p>No active study groups yet. Create one by finding matches!</p>';
        }
    } catch (error) {
        console.error('Error:', error);
        groupsList.innerHTML = '<p>Error loading groups. Please try again.</p>';
    }
}

// Display Groups
function displayGroups(groups) {
    const groupsList = document.getElementById('groupsList');

    let html = '';
    groups.forEach(group => {
        html += `
            <div class="group-card">
                <h3>${group.name}</h3>
                <p><strong>Subject:</strong> ${group.subject}</p>
                <p><strong>Meeting Time:</strong> ${group.meeting_time}</p>
                <p><strong>Location:</strong> ${group.location}</p>
                <div class="group-members">
                    ${group.members.map(member => `<span class="member-tag">${member}</span>`).join('')}
                </div>
            </div>
        `;
    });

    groupsList.innerHTML = html;
}

// Show Alert Message
function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    const container = document.querySelector('.section.active');
    container.insertBefore(alert, container.firstChild);

    setTimeout(() => {
        alert.remove();
    }, 5000);
}

// Load sample data on page load (for demo)
window.addEventListener('load', () => {
    console.log('Study Group Matcher loaded successfully!');
    console.log('Backend API URL:', API_URL);
});