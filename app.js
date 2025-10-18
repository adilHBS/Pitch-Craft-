// *Kadam 1: Apni Firebase Configuration yahan daalen*
const firebaseConfig = {
    apiKey: "AIzaSyD8J_1ODEdI0BW0Dfqd6H844jF1v4h0YTs",
    authDomain: "pitch-craft-dba42.firebaseapp.com",
    projectId: "pitch-craft-dba42",
    storageBucket: "pitch-craft-dba42.firebasestorage.app",
    messagingSenderId: "375427058209",
    appId: "1:375427058209:web:b02c0dd6c516e9d028b160",
    measurementId: "G-5999L19JFG"
  };

    // ... baaki keys

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

// --- HTML Elements ---
const authUI = document.getElementById('auth-ui');
const dashboard = document.getElementById('dashboard');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const signupBtn = document.getElementById('signup-btn');
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const authError = document.getElementById('auth-error');
const welcomeMessage = document.getElementById('welcome-message');

const ideaInput = document.getElementById('idea-input');
const generatePitchBtn = document.getElementById('generate-pitch-btn');
const generatedPitchSection = document.getElementById('generated-pitch');
const savePitchBtn = document.getElementById('save-pitch-btn');
const newPitchBtn = document.getElementById('new-pitch-btn');

const pitchesList = document.getElementById('pitches-list');

// --- SIMULATED AI GENERATION FUNCTION (Real mein yahan Firebase Function call hoga) ---
function simulateAIGeneration(idea) {
    // PitchCraft Example data (for demonstration only)
    if (idea.toLowerCase().includes("mentor")) {
        return {
            name: "MentorMate", // [cite: 17]
            tagline: "Guidance Meets Growth.", // [cite: 18]
            pitch: "A platform connecting learners with industry mentors.", // [cite: 19]
            audience: "Students and young professionals seeking career guidance.", // [cite: 32]
            heroCopy: "Unlock Your Potential. Connect with the best in the industry instantly!" // [cite: 33]
        };
    } else {
        // Generic output
        return {
            name: "IdeaGenius",
            tagline: "Ideas to reality, instantly.",
            pitch: "A revolutionary tool that transforms raw ideas into professional pitches using multimodal AI.",
            audience: "Aspiring founders and innovators.",
            heroCopy: "Stop thinking, Start Pitching. Get your perfect startup copy in seconds!"
        };
    }
}

// --- UI HANDLERS ---
function toggleUI(user) {
    if (user) {
        authUI.classList.add('hidden');
        dashboard.classList.remove('hidden');
        welcomeMessage.textContent = `Welcome, ${user.email.split('@')[0]}!`;
        loadSavedPitches(user.uid);
    } else {
        authUI.classList.remove('hidden');
        dashboard.classList.add('hidden');
        generatedPitchSection.classList.add('hidden');
    }
}

function displayPitch(pitchData) {
    document.getElementById('output-name').textContent = pitchData.name;
    document.getElementById('output-tagline').textContent = pitchData.tagline;
    document.getElementById('output-pitch').textContent = pitchData.pitch;
    document.getElementById('output-audience').textContent = pitchData.audience;
    document.getElementById('output-hero-copy').textContent = pitchData.heroCopy;
    
    // Pitch ko save karne ke liye temporary data store karen
    generatedPitchSection.pitchDataToSave = pitchData;

    generatedPitchSection.classList.remove('hidden');
    document.getElementById('create-pitch-form').classList.add('hidden');
}

function resetPitchForm() {
    ideaInput.value = '';
    generatedPitchSection.classList.add('hidden');
    document.getElementById('create-pitch-form').classList.remove('hidden');
}

// --- AUTHENTICATION LOGIC ---
auth.onAuthStateChanged((user) => {
    toggleUI(user);
});

signupBtn.addEventListener('click', () => {
    authError.textContent = '';
    const email = emailInput.value;
    const password = passwordInput.value;
    auth.createUserWithEmailAndPassword(email, password)
        .catch(error => {
            authError.textContent = `Registration Error: ${error.message}`;
        });
});

loginBtn.addEventListener('click', () => {
    authError.textContent = '';
    const email = emailInput.value;
    const password = passwordInput.value;
    auth.signInWithEmailAndPassword(email, password)
        .catch(error => {
            authError.textContent = `Login Error: ${error.message}`;
        });
});

logoutBtn.addEventListener('click', () => {
    auth.signOut();
});

// --- PITCH GENERATION & DATABASE LOGIC ---

generatePitchBtn.addEventListener('click', () => {
    const idea = ideaInput.value.trim();
    if (idea.length < 10) {
        alert("Please enter a detailed startup idea.");
        return;
    }

    // AI generation simulate karen
    const pitchData = simulateAIGeneration(idea);
    displayPitch(pitchData);
});

savePitchBtn.addEventListener('click', () => {
    const user = auth.currentUser;
    const dataToSave = generatedPitchSection.pitchDataToSave;

    if (user && dataToSave) {
        const newPitchRef = db.ref('users/' + user.uid + '/pitches').push();
        newPitchRef.set({
            ...dataToSave,
            originalIdea: ideaInput.value,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        })
        .then(() => {
            alert("Pitch saved successfully!");
            // Refresh saved pitches list
            loadSavedPitches(user.uid);
        })
        .catch(error => {
            alert(`Save Error: ${error.message}`);
        });
    }
});

newPitchBtn.addEventListener('click', resetPitchForm);

// --- LOAD SAVED PITCHES ---
function loadSavedPitches(userId) {
    pitchesList.innerHTML = '';
    const userPitchesRef = db.ref('users/' + userId + '/pitches').orderByChild('timestamp');

    userPitchesRef.once('value', (snapshot) => {
        if (snapshot.exists()) {
            snapshot.forEach((childSnapshot) => {
                const pitch = childSnapshot.val();
                const key = childSnapshot.key;
                
                const listItem = document.createElement('li');
                listItem.innerHTML = `
                    <strong>${pitch.name || 'Untitled Idea'}</strong>: ${pitch.tagline}
                    <p class="small-text">${pitch.originalIdea.substring(0, 50)}...</p>
                `;
                pitchesList.prepend(listItem); // Naye pitches upar dikhane ke liye
            });
        } else {
            pitchesList.innerHTML = '<li>No saved pitches yet.</li>';
        }
    });
}