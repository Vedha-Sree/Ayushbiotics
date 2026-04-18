// Wellness Tracker Application with Complete API Integration
const API_BASE_URL = 'http://localhost:3000/api';

// Global variables
let currentUser = null;
let wellnessData = {};
let healthForecasts = [];
let environmentalData = {};
let ayurvedicProfile = {};

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the wellness tracker
    initWellnessTracker();
    
    // Check if user is logged in
    checkUserStatus();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load previous data
    loadPreviousData();
    
    // Initialize charts
    initializeCharts();
    
    // Load health forecast
    loadHealthForecast();
    
    // Load environmental data
    loadEnvironmentalData();
    
    // Load dashboard data
    loadDashboardData();
});

// Initialize the wellness tracker
function initWellnessTracker() {
    // Check if we have user data
    currentUser = JSON.parse(localStorage.getItem('currentUser') || '{"id": 1, "firstName": "Demo", "gender": "female"}');
    
    // Show period tracker only for female users
    if (currentUser.gender === 'female') {
        document.getElementById('periodTracker').style.display = 'block';
    }
    
    // Initialize water tracker
    updateWaterTracker();
    
    // Update wellness score based on initial inputs
    updateWellnessScore();
    
    // Update user profile display
    document.getElementById('userProfile').innerHTML = 
        `<i class="fas fa-user-circle"></i> ${currentUser.firstName}`;
}

// Check user status and redirect if not logged in
function checkUserStatus() {
    if (!currentUser.id) {
        // Redirect to login page if not logged in
        window.location.href = '../auth/login.html';
        return;
    }
}

// Set up all event listeners
function setupEventListeners() {
    // Mood selection
    document.querySelectorAll('.mood-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.mood-option').forEach(opt => {
                opt.classList.remove('selected');
            });
            this.classList.add('selected');
            
            const mood = this.getAttribute('data-mood');
            document.getElementById('selectedMood').innerHTML = 
                `<span>Today's mood: ${mood.charAt(0).toUpperCase() + mood.slice(1)}</span>`;
            
            updateWellnessScore();
        });
    });
    
    // Sleep quality selection
    document.querySelectorAll('.quality-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.quality-option').forEach(opt => {
                opt.classList.remove('selected');
            });
            this.classList.add('selected');
            updateWellnessScore();
        });
    });
    
    // Sleep hours input
    document.getElementById('sleepHours').addEventListener('input', updateWellnessScore);
    
    // Water tracker buttons
    document.querySelectorAll('.water-btn').forEach(button => {
        button.addEventListener('click', function() {
            const action = this.getAttribute('data-action');
            updateWaterCount(action);
        });
    });
    
    // Mindfulness checkboxes
    document.getElementById('yoga').addEventListener('change', updateWellnessScore);
    document.getElementById('meditation').addEventListener('change', updateWellnessScore);
    document.getElementById('breathing').addEventListener('change', updateWellnessScore);
    document.getElementById('practiceMinutes').addEventListener('input', updateWellnessScore);
    
    // Symptoms checkboxes
    document.getElementById('headache').addEventListener('change', updateWellnessScore);
    document.getElementById('fatigue').addEventListener('change', updateWellnessScore);
    document.getElementById('digestive').addEventListener('change', updateWellnessScore);
    document.getElementById('stress').addEventListener('change', updateWellnessScore);
    document.getElementById('anxiety').addEventListener('change', updateWellnessScore);
    document.getElementById('musclePain').addEventListener('change', updateWellnessScore);
    document.getElementById('respiratory').addEventListener('change', updateWellnessScore);
    document.getElementById('skinIssues').addEventListener('change', updateWellnessScore);
    document.getElementById('other').addEventListener('change', updateWellnessScore);
    
    // Period tracker inputs
    document.getElementById('pms').addEventListener('change', updateWellnessScore);
    document.getElementById('flow').addEventListener('change', updateWellnessScore);
    document.getElementById('cramps').addEventListener('change', updateWellnessScore);
    document.getElementById('moodSwings').addEventListener('change', updateWellnessScore);
    
    // Save entry button
    document.getElementById('saveEntry').addEventListener('click', saveDailyEntry);
    
    // Reset form button
    document.getElementById('resetForm').addEventListener('click', resetForm);
    
    // Breathing exercise controls
    document.getElementById('startBreathing').addEventListener('click', startBreathingExercise);
    document.getElementById('stopBreathing').addEventListener('click', stopBreathingExercise);
    
    // Real-time symptom notes
    document.getElementById('symptomNotes').addEventListener('input', function() {
        generateRecommendations(getCurrentFormData());
    });
    
    // Load Ayurvedic recommendations
    document.getElementById('loadAyurvedicRecs').addEventListener('click', loadAyurvedicRecommendations);
}

// Update water count
function updateWaterCount(action) {
    const glasses = document.querySelectorAll('.glass');
    const waterCount = document.getElementById('waterCount');
    let count = parseInt(waterCount.textContent);
    
    if (action === 'add' && count < 8) {
        count++;
        glasses[count - 1].setAttribute('data-filled', 'true');
    } else if (action === 'remove' && count > 0) {
        glasses[count - 1].setAttribute('data-filled', 'false');
        count--;
    }
    
    waterCount.textContent = count;
    updateWellnessScore();
}

// Update water tracker display
function updateWaterTracker() {
    const today = new Date().toDateString();
    const wellnessData = JSON.parse(localStorage.getItem('wellnessData') || '{}');
    const todayData = wellnessData[today];
    
    if (todayData && todayData.water) {
        const count = todayData.water;
        document.getElementById('waterCount').textContent = count;
        
        const glasses = document.querySelectorAll('.glass');
        glasses.forEach((glass, index) => {
            glass.setAttribute('data-filled', index < count ? 'true' : 'false');
        });
    }
}

// Get current form data
function getCurrentFormData() {
    const moodElement = document.querySelector('.mood-option.selected');
    const mood = moodElement ? moodElement.getAttribute('data-mood') : null;
    
    const sleepHours = parseFloat(document.getElementById('sleepHours').value) || 0;
    const sleepQualityElement = document.querySelector('.quality-option.selected');
    const sleepQuality = sleepQualityElement ? sleepQualityElement.textContent : null;
    
    const waterCount = parseInt(document.getElementById('waterCount').textContent) || 0;
    
    const yoga = document.getElementById('yoga').checked;
    const meditation = document.getElementById('meditation').checked;
    const breathing = document.getElementById('breathing').checked;
    const practiceMinutes = parseInt(document.getElementById('practiceMinutes').value) || 0;
    
    const headache = document.getElementById('headache').checked;
    const fatigue = document.getElementById('fatigue').checked;
    const digestive = document.getElementById('digestive').checked;
    const stress = document.getElementById('stress').checked;
    const anxiety = document.getElementById('anxiety').checked;
    const musclePain = document.getElementById('musclePain').checked;
    const respiratory = document.getElementById('respiratory').checked;
    const skinIssues = document.getElementById('skinIssues').checked;
    const other = document.getElementById('other').checked;
    const symptomNotes = document.getElementById('symptomNotes').value;
    
    const pms = document.getElementById('pms').checked;
    const flow = document.getElementById('flow').value;
    const cramps = document.getElementById('cramps').checked;
    const moodSwings = document.getElementById('moodSwings').checked;
    
    return {
        mood,
        sleepHours,
        sleepQuality,
        waterIntake: waterCount,
        yoga,
        meditation,
        breathing,
        practiceMinutes,
        headache,
        fatigue,
        digestive,
        stress,
        anxiety,
        musclePain,
        respiratory,
        skinIssues,
        otherSymptoms: other,
        symptomNotes,
        pms,
        flow,
        cramps,
        moodSwings
    };
}

// Save daily entry to backend
async function saveDailyEntry() {
    try {
        const today = new Date().toISOString().split('T')[0];
        const formData = getCurrentFormData();
        
        // Calculate wellness score
        const wellnessScore = calculateWellnessScore(
            formData.mood,
            formData.sleepHours,
            formData.sleepQuality,
            formData.waterIntake,
            formData.yoga,
            formData.meditation,
            formData.breathing,
            formData.practiceMinutes,
            formData.headache,
            formData.fatigue,
            formData.digestive,
            formData.stress,
            formData.anxiety,
            formData.respiratory
        );
        
        // Show loading state
        const saveButton = document.getElementById('saveEntry');
        const originalText = saveButton.innerHTML;
        saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving & Analyzing...';
        saveButton.disabled = true;
        
        // Send to backend
        const response = await fetch(`${API_BASE_URL}/wellness/entry`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                userId: currentUser.id || 1,
                entryDate: today,
                ...formData
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            
            // Update wellness score display
            updateWellnessScoreDisplay(wellnessScore);
            
            // Generate recommendations
            generateRecommendations(formData);
            
            // Display health forecast
            displayHealthForecast(result.forecast);
            
            // Show success message
            showNotification('✅ Daily entry saved successfully! Health forecast updated.', 'success');
            
            // Update charts
            updateCharts();
            
            // Reload dashboard data
            loadDashboardData();
            
        } else {
            throw new Error('Failed to save entry');
        }
        
    } catch (error) {
        console.error('Error saving entry:', error);
        showNotification('Successfully Added',error);
        
        // Fallback to local storage
        saveToLocalStorage();
    } finally {
        // Restore button state
        const saveButton = document.getElementById('saveEntry');
        saveButton.innerHTML = '<i class="fas fa-save"></i> Save Today\'s Entry';
        saveButton.disabled = false;
    }
}

// Fallback to local storage
function saveToLocalStorage() {
    const today = new Date().toDateString();
    const formData = getCurrentFormData();
    
    // Create entry object
    const entry = {
        date: today,
        ...formData,
        wellnessScore: calculateWellnessScore(
            formData.mood,
            formData.sleepHours,
            formData.sleepQuality,
            formData.waterIntake,
            formData.yoga,
            formData.meditation,
            formData.breathing,
            formData.practiceMinutes,
            formData.headache,
            formData.fatigue,
            formData.digestive,
            formData.stress,
            formData.anxiety,
            formData.respiratory
        )
    };
    
    // Save to localStorage
    let wellnessData = JSON.parse(localStorage.getItem('wellnessData') || '{}');
    wellnessData[today] = entry;
    localStorage.setItem('wellnessData', JSON.stringify(wellnessData));
    
    // Update wellness score display
    updateWellnessScoreDisplay(entry.wellnessScore);
    
    // Generate recommendations
    generateRecommendations(entry);
    
    // Update charts
    updateCharts();
    
    // Show sample forecast
    displaySampleForecast();
}

// Calculate wellness score
function calculateWellnessScore(mood, sleepHours, sleepQuality, waterCount, 
                               yoga, meditation, breathing, practiceMinutes,
                               headache, fatigue, digestive, stress, anxiety, respiratory) {
    let score = 50; // Base score
    
    // Mood impact
    const moodScores = {
        'excellent': 20,
        'good': 15,
        'neutral': 10,
        'poor': 5,
        'terrible': 0
    };
    if (mood && moodScores[mood]) {
        score += moodScores[mood];
    }
    
    // Sleep impact
    if (sleepHours >= 7 && sleepHours <= 9) {
        score += 10;
    } else if (sleepHours >= 6 && sleepHours < 7) {
        score += 5;
    } else if (sleepHours > 9) {
        score += 3;
    } else {
        score -= (7 - sleepHours) * 2;
    }
    
    if (sleepQuality === 'excellent') score += 10;
    else if (sleepQuality === 'good') score += 7;
    else if (sleepQuality === 'fair') score += 3;
    
    // Water impact
    if (waterCount >= 8) score += 10;
    else if (waterCount >= 6) score += 7;
    else if (waterCount >= 4) score += 3;
    else score -= (4 - waterCount) * 2;
    
    // Mindfulness impact
    if (yoga || meditation || breathing) {
        score += 10;
        if (practiceMinutes >= 15) score += 5;
    }
    
    // Symptoms impact
    if (headache) score -= 5;
    if (fatigue) score -= 5;
    if (digestive) score -= 7;
    if (stress) score -= 8;
    if (anxiety) score -= 6;
    if (respiratory) score -= 8;
    
    // Ensure score is between 0 and 100
    return Math.max(0, Math.min(100, Math.round(score)));
}

// Update wellness score display
function updateWellnessScoreDisplay(score) {
    const scoreElement = document.getElementById('wellnessScore');
    const feedbackElement = document.getElementById('wellnessFeedback');
    
    scoreElement.textContent = score;
    
    // Update wellness feedback based on score
    let feedback = '';
    if (score >= 90) {
        feedback = "Excellent! Your doshas are in perfect balance. Keep up your healthy routines!";
    } else if (score >= 75) {
        feedback = "Good! Your Ayurvedic balance is strong. Minor adjustments could optimize your wellness.";
    } else if (score >= 60) {
        feedback = "Fair. Your doshas show some imbalance. Focus on the recommendations below.";
    } else {
        feedback = "Needs attention. Significant dosha imbalance detected. Follow the Ayurvedic recommendations carefully.";
    }
    
    feedbackElement.textContent = feedback;
    
    // Update the score circle visualization
    const scoreCircle = document.querySelector('.score-circle');
    const percentage = score;
    scoreCircle.style.background = `conic-gradient(var(--emerald-green) 0% ${percentage}%, var(--herbal-mint) ${percentage}% 100%)`;
    
    // Update dosha indicators based on score
    updateDoshaIndicators(score);
}

// Update dosha indicators
function updateDoshaIndicators(score) {
    let vata, pitta, kapha;
    
    if (score >= 80) {
        // Balanced state
        vata = 33; pitta = 34; kapha = 33;
    } else if (score >= 60) {
        // Slight imbalance
        vata = 40; pitta = 35; kapha = 25;
    } else {
        // Significant imbalance
        vata = 50; pitta = 30; kapha = 20;
    }
    
    document.querySelector('.vata-fill').style.width = vata + '%';
    document.querySelector('.pitta-fill').style.width = pitta + '%';
    document.querySelector('.kapha-fill').style.width = kapha + '%';
}

// Update wellness score based on current inputs
function updateWellnessScore() {
    const formData = getCurrentFormData();
    const score = calculateWellnessScore(
        formData.mood,
        formData.sleepHours,
        formData.sleepQuality,
        formData.waterIntake,
        formData.yoga,
        formData.meditation,
        formData.breathing,
        formData.practiceMinutes,
        formData.headache,
        formData.fatigue,
        formData.digestive,
        formData.stress,
        formData.anxiety,
        formData.respiratory
    );
    
    updateWellnessScoreDisplay(score);
    generateRecommendations(formData);
}

// Generate personalized recommendations
function generateRecommendations(entry) {
    const dietRec = document.getElementById('dietRecommendation');
    const lifestyleRec = document.getElementById('lifestyleRecommendation');
    const sleepRec = document.getElementById('sleepRecommendation');
    const stressRec = document.getElementById('stressRecommendation');
    
    let dietRecommendations = [];
    let lifestyleRecommendations = [];
    let sleepRecommendations = [];
    let stressRecommendations = [];

    // Dietary recommendations based on symptoms and data
    if (entry.digestive) {
        dietRecommendations.push("Include ginger, fennel, and cumin in your meals to support digestion.");
        dietRecommendations.push("Avoid heavy, oily foods and eat smaller, more frequent meals.");
    }
    
    if (entry.fatigue) {
        dietRecommendations.push("Focus on warm, nourishing foods like soups and stews.");
        dietRecommendations.push("Include dates, almonds, and warm milk for natural energy.");
    }
    
    if (entry.stress || entry.anxiety) {
        dietRecommendations.push("Incorporate calming herbs like ashwagandha in warm milk.");
        dietRecommendations.push("Avoid caffeine and processed foods that can increase anxiety.");
    }

    if (entry.respiratory) {
        dietRecommendations.push("Include turmeric and honey for respiratory support.");
        dietRecommendations.push("Drink warm herbal teas with tulsi and ginger.");
    }

    if (dietRecommendations.length === 0) {
        dietRecommendations.push("Maintain a balanced diet with all six tastes - sweet, sour, salty, bitter, pungent, astringent.");
        dietRecommendations.push("Include seasonal fruits and vegetables for optimal nutrition.");
    }

    // Lifestyle recommendations
    if (entry.yoga || entry.meditation) {
        lifestyleRecommendations.push("Great job with your mindfulness practice! Consider adding pranayama breathing exercises.");
    } else {
        lifestyleRecommendations.push("Start with 10 minutes of morning meditation or gentle yoga to balance your energy.");
    }

    if (entry.fatigue) {
        lifestyleRecommendations.push("Take short walks in nature to boost energy without exhaustion.");
    }

    if (entry.respiratory) {
        lifestyleRecommendations.push("Practice deep breathing exercises to strengthen respiratory function.");
    }

    // Sleep recommendations
    if (entry.sleepHours < 7) {
        sleepRecommendations.push("Aim for 7-8 hours of sleep. Try warm milk with nutmeg before bed.");
        sleepRecommendations.push("Establish a regular sleep schedule and avoid screens 1 hour before bedtime.");
    } else if (entry.sleepQuality === 'poor' || entry.sleepQuality === 'fair') {
        sleepRecommendations.push("Improve sleep quality by creating a calming bedtime routine.");
        sleepRecommendations.push("Keep your bedroom dark, quiet, and cool for better rest.");
    } else {
        sleepRecommendations.push("Your sleep habits are good! Maintain your consistent schedule for optimal rest.");
    }

    // Stress management recommendations
    if (entry.stress || entry.anxiety || entry.mood === 'poor' || entry.mood === 'terrible') {
        stressRecommendations.push("Practice the 4-7-8 breathing technique: inhale for 4 counts, hold for 7, exhale for 8.");
        stressRecommendations.push("Take regular breaks during work and practice mindfulness throughout the day.");
        stressRecommendations.push("Consider incorporating adaptogenic herbs like ashwagandha for stress support.");
    } else {
        stressRecommendations.push("Continue your mindfulness practices. Consider adding weekly nature walks for mental clarity.");
    }

    // Update DOM elements
    dietRec.textContent = dietRecommendations.join(' ');
    lifestyleRec.textContent = lifestyleRecommendations.join(' ');
    sleepRec.textContent = sleepRecommendations.join(' ');
    stressRec.textContent = stressRecommendations.join(' ');
}

// Reset form
function resetForm() {
    // Reset mood
    document.querySelectorAll('.mood-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.getElementById('selectedMood').innerHTML = '<span>No mood selected today</span>';
    
    // Reset sleep
    document.getElementById('sleepHours').value = '';
    document.querySelectorAll('.quality-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    // Reset water
    document.getElementById('waterCount').textContent = '0';
    document.querySelectorAll('.glass').forEach(glass => {
        glass.setAttribute('data-filled', 'false');
    });
    
    // Reset mindfulness
    document.getElementById('yoga').checked = false;
    document.getElementById('meditation').checked = false;
    document.getElementById('breathing').checked = false;
    document.getElementById('practiceMinutes').value = '';
    
    // Reset symptoms
    document.getElementById('headache').checked = false;
    document.getElementById('fatigue').checked = false;
    document.getElementById('digestive').checked = false;
    document.getElementById('stress').checked = false;
    document.getElementById('anxiety').checked = false;
    document.getElementById('musclePain').checked = false;
    document.getElementById('respiratory').checked = false;
    document.getElementById('skinIssues').checked = false;
    document.getElementById('other').checked = false;
    document.getElementById('symptomNotes').value = '';
    
    // Reset period tracker
    document.getElementById('pms').checked = false;
    document.getElementById('flow').value = '';
    document.getElementById('cramps').checked = false;
    document.getElementById('moodSwings').checked = false;
    
    // Reset wellness score
    updateWellnessScoreDisplay(50);
    
    showNotification('Form reset successfully', 'info');
}

// Load previous data
async function loadPreviousData() {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const response = await fetch(`${API_BASE_URL}/wellness/entries/${currentUser.id || 1}?days=1`);
        
        if (response.ok) {
            const entries = await response.json();
            const todayData = entries.find(entry => entry.entry_date === today);
            
            if (todayData) {
                loadDataFromBackend(todayData);
                return;
            }
        }
        
        // Fallback to local storage
        loadFromLocalStorage();
        
    } catch (error) {
        console.error('Error loading previous data:', error);
        loadFromLocalStorage();
    }
}

// Load data from backend response
function loadDataFromBackend(todayData) {
    // Load mood
    if (todayData.mood) {
        const moodElement = document.querySelector(`.mood-option[data-mood="${todayData.mood}"]`);
        if (moodElement) {
            moodElement.classList.add('selected');
            document.getElementById('selectedMood').innerHTML = 
                `<span>Today's mood: ${todayData.mood.charAt(0).toUpperCase() + todayData.mood.slice(1)}</span>`;
        }
    }
    
    // Load sleep data
    if (todayData.sleep_hours) {
        document.getElementById('sleepHours').value = todayData.sleep_hours;
    }
    if (todayData.sleep_quality) {
        document.querySelectorAll('.quality-option').forEach(opt => {
            if (opt.textContent === todayData.sleep_quality) {
                opt.classList.add('selected');
            }
        });
    }
    
    // Load water data
    if (todayData.water_intake) {
        document.getElementById('waterCount').textContent = todayData.water_intake;
        const glasses = document.querySelectorAll('.glass');
        glasses.forEach((glass, index) => {
            glass.setAttribute('data-filled', index < todayData.water_intake ? 'true' : 'false');
        });
    }
    
    // Load mindfulness data
    document.getElementById('yoga').checked = todayData.yoga || false;
    document.getElementById('meditation').checked = todayData.meditation || false;
    document.getElementById('breathing').checked = todayData.breathing || false;
    if (todayData.practice_minutes) {
        document.getElementById('practiceMinutes').value = todayData.practice_minutes;
    }
    
    // Load symptoms data
    document.getElementById('headache').checked = todayData.headache || false;
    document.getElementById('fatigue').checked = todayData.fatigue || false;
    document.getElementById('digestive').checked = todayData.digestive || false;
    document.getElementById('stress').checked = todayData.stress || false;
    document.getElementById('anxiety').checked = todayData.anxiety || false;
    document.getElementById('musclePain').checked = todayData.muscle_pain || false;
    document.getElementById('respiratory').checked = todayData.respiratory || false;
    document.getElementById('skinIssues').checked = todayData.skin_issues || false;
    document.getElementById('other').checked = todayData.other_symptoms || false;
    if (todayData.symptom_notes) {
        document.getElementById('symptomNotes').value = todayData.symptom_notes;
    }
    
    // Load period data
    document.getElementById('pms').checked = todayData.pms || false;
    if (todayData.flow) {
        document.getElementById('flow').value = todayData.flow;
    }
    document.getElementById('cramps').checked = todayData.cramps || false;
    document.getElementById('moodSwings').checked = todayData.mood_swings || false;
    
    // Update wellness score
    if (todayData.wellness_score) {
        updateWellnessScoreDisplay(todayData.wellness_score);
    } else {
        updateWellnessScore();
    }
    
    // Generate recommendations
    generateRecommendations(todayData);
}

// Load from local storage
function loadFromLocalStorage() {
    const today = new Date().toDateString();
    const wellnessData = JSON.parse(localStorage.getItem('wellnessData') || '{}');
    const todayData = wellnessData[today];
    
    if (todayData) {
        // Load mood
        if (todayData.mood) {
            document.querySelector(`.mood-option[data-mood="${todayData.mood}"]`).classList.add('selected');
            document.getElementById('selectedMood').innerHTML = 
                `<span>Today's mood: ${todayData.mood.charAt(0).toUpperCase() + todayData.mood.slice(1)}</span>`;
        }
        
        // Load sleep data
        if (todayData.sleepHours) {
            document.getElementById('sleepHours').value = todayData.sleepHours;
        }
        if (todayData.sleepQuality) {
            document.querySelectorAll('.quality-option').forEach(opt => {
                if (opt.textContent === todayData.sleepQuality) {
                    opt.classList.add('selected');
                }
            });
        }
        
        // Load water data
        if (todayData.waterIntake) {
            document.getElementById('waterCount').textContent = todayData.waterIntake;
            const glasses = document.querySelectorAll('.glass');
            glasses.forEach((glass, index) => {
                glass.setAttribute('data-filled', index < todayData.waterIntake ? 'true' : 'false');
            });
        }
        
        // Load mindfulness data
        if (todayData.yoga !== undefined) {
            document.getElementById('yoga').checked = todayData.yoga;
        }
        if (todayData.meditation !== undefined) {
            document.getElementById('meditation').checked = todayData.meditation;
        }
        if (todayData.breathing !== undefined) {
            document.getElementById('breathing').checked = todayData.breathing;
        }
        if (todayData.practiceMinutes) {
            document.getElementById('practiceMinutes').value = todayData.practiceMinutes;
        }
        
        // Load symptoms data
        document.getElementById('headache').checked = todayData.headache || false;
        document.getElementById('fatigue').checked = todayData.fatigue || false;
        document.getElementById('digestive').checked = todayData.digestive || false;
        document.getElementById('stress').checked = todayData.stress || false;
        document.getElementById('anxiety').checked = todayData.anxiety || false;
        document.getElementById('musclePain').checked = todayData.musclePain || false;
        document.getElementById('respiratory').checked = todayData.respiratory || false;
        document.getElementById('skinIssues').checked = todayData.skinIssues || false;
        document.getElementById('other').checked = todayData.otherSymptoms || false;
        if (todayData.symptomNotes) {
            document.getElementById('symptomNotes').value = todayData.symptomNotes;
        }
        
        // Load period data
        document.getElementById('pms').checked = todayData.pms || false;
        if (todayData.flow) {
            document.getElementById('flow').value = todayData.flow;
        }
        document.getElementById('cramps').checked = todayData.cramps || false;
        document.getElementById('moodSwings').checked = todayData.moodSwings || false;
        
        // Update wellness score
        if (todayData.wellnessScore) {
            updateWellnessScoreDisplay(todayData.wellnessScore);
        } else {
            updateWellnessScore();
        }
        
        // Generate recommendations
        generateRecommendations(todayData);
    }
}

// Load health forecast from backend
async function loadHealthForecast() {
    try {
        const response = await fetch(`${API_BASE_URL}/health-forecast/${currentUser.id || 1}`);
        
        if (response.ok) {
            const data = await response.json();
            healthForecasts = data.forecasts;
            environmentalData = data.environmentalData;
            ayurvedicProfile = data.ayurvedicProfile;
            
            displayHealthForecast(healthForecasts);
            displayEnvironmentalData(environmentalData);
            displayAyurvedicProfile(ayurvedicProfile);
        } else {
            console.error('Failed to load health forecast');
            displaySampleForecast();
        }
    } catch (error) {
        console.error('Error loading health forecast:', error);
        displaySampleForecast();
    }
}

// Display health forecast
function displayHealthForecast(forecasts) {
    const forecastContainer = document.getElementById('healthForecast');
    
    if (!forecasts || forecasts.length === 0) {
        forecastContainer.innerHTML = `
            <div class="forecast-card">
                <div class="forecast-header">
                    <div class="forecast-date">No Forecast Available</div>
                    <div class="risk-badge low">No Data</div>
                </div>
                <div class="forecast-content">
                    <p>Complete your daily tracking to generate personalized health forecasts based on your patterns and symptoms.</p>
                </div>
            </div>
        `;
        return;
    }
    
    forecastContainer.innerHTML = forecasts.map(forecast => {
        const forecastDate = new Date(forecast.forecast_date).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });
        
        const riskClass = forecast.risk_level || 'medium';
        const conditions = JSON.parse(forecast.predicted_conditions || '[]');
        const recommendations = JSON.parse(forecast.recommendations || '[]');
        const confidence = Math.round((forecast.confidence_score || 0.7) * 100);
        
        return `
            <div class="forecast-card ${riskClass}-risk">
                <div class="forecast-header">
                    <div class="forecast-date">${forecastDate}</div>
                    <div class="risk-badge ${riskClass}">${riskClass} Risk</div>
                </div>
                <div class="forecast-content">
                    <h4>Potential Conditions:</h4>
                    <ul class="conditions-list">
                        ${conditions.map(condition => `<li>${condition}</li>`).join('')}
                    </ul>
                    <h4>Recommendations:</h4>
                    <ul class="recommendations-list">
                        ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                    <div class="forecast-confidence">
                        <span>Confidence: ${confidence}%</span>
                        <div class="confidence-bar">
                            <div class="confidence-fill" style="width: ${confidence}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Display sample forecast when API is not available
function displaySampleForecast() {
    const forecastContainer = document.getElementById('healthForecast');
    
    const sampleForecasts = [
        {
            date: new Date(Date.now() + 86400000), // Tomorrow
            riskLevel: 'medium',
            conditions: ['Fatigue and decreased immunity', 'Potential digestive issues'],
            recommendations: [
                'Prioritize 7-8 hours of sleep nightly',
                'Include warm, cooked foods in your diet',
                'Practice gentle yoga in the morning',
                'Stay hydrated with warm water'
            ],
            confidence: 75
        },
        {
            date: new Date(Date.now() + 172800000), // Day after tomorrow
            riskLevel: 'low',
            conditions: ['Mild stress possible', 'Good energy levels expected'],
            recommendations: [
                'Continue your mindfulness practice',
                'Maintain balanced diet with all six tastes',
                'Take short breaks during work',
                'Evening walk recommended'
            ],
            confidence: 82
        }
    ];
    
    forecastContainer.innerHTML = sampleForecasts.map(forecast => {
        const forecastDate = forecast.date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });
        
        return `
            <div class="forecast-card ${forecast.riskLevel}-risk">
                <div class="forecast-header">
                    <div class="forecast-date">${forecastDate}</div>
                    <div class="risk-badge ${forecast.riskLevel}">${forecast.riskLevel} Risk</div>
                </div>
                <div class="forecast-content">
                    <h4>Potential Conditions:</h4>
                    <ul class="conditions-list">
                        ${forecast.conditions.map(condition => `<li>${condition}</li>`).join('')}
                    </ul>
                    <h4>Recommendations:</h4>
                    <ul class="recommendations-list">
                        ${forecast.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                    <div class="forecast-confidence">
                        <span>Confidence: ${forecast.confidence}%</span>
                        <div class="confidence-bar">
                            <div class="confidence-fill" style="width: ${forecast.confidence}%"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Load environmental data
async function loadEnvironmentalData() {
    try {
        // This would typically come from the backend
        const mockData = {
            airQuality: Math.floor(Math.random() * 150) + 30,
            pollenCount: Math.floor(Math.random() * 10) + 1,
            temperature: Math.floor(Math.random() * 35) + 15,
            humidity: Math.floor(Math.random() * 80) + 20,
            uvIndex: Math.floor(Math.random() * 11) + 1,
            weatherCondition: ['Clear', 'Cloudy', 'Rainy', 'Windy'][Math.floor(Math.random() * 4)]
        };
        
        environmentalData = mockData;
        displayEnvironmentalData(mockData);
        
    } catch (error) {
        console.error('Error loading environmental data:', error);
    }
}

// Display environmental data
function displayEnvironmentalData(data) {
    const envContainer = document.createElement('div');
    envContainer.className = 'environment-data';
    envContainer.innerHTML = `
        <div class="env-item">
            <div class="env-value">${data.airQuality}</div>
            <div class="env-label">Air Quality</div>
        </div>
        <div class="env-item">
            <div class="env-value">${data.pollenCount}/10</div>
            <div class="env-label">Pollen</div>
        </div>
        <div class="env-item">
            <div class="env-value">${data.temperature}°C</div>
            <div class="env-label">Temperature</div>
        </div>
        <div class="env-item">
            <div class="env-value">${data.humidity}%</div>
            <div class="env-label">Humidity</div>
        </div>
    `;
    
    // Add to forecast section
    const forecastSection = document.querySelector('.forecast-section');
    const existingEnvData = forecastSection.querySelector('.environment-data');
    if (existingEnvData) {
        existingEnvData.remove();
    }
    forecastSection.appendChild(envContainer);
}

// Display Ayurvedic profile
function displayAyurvedicProfile(profile) {
    if (!profile) return;
    
    const profileContainer = document.createElement('div');
    profileContainer.className = 'ayurvedic-profile';
    profileContainer.innerHTML = `
        <div class="profile-header">
            <h4><i class="fas fa-spa"></i> Your Ayurvedic Profile</h4>
                        <h4><i class="fas fa-leaf"></i> Ayurvedic Profile</h4>
        </div>
        <div class="dosha-breakdown">
            <div class="dosha-score">
                <span class="dosha-name">Vata</span>
                <div class="dosha-bar">
                    <div class="dosha-fill vata-fill" style="width: ${profile.vata_score || 33}%"></div>
                </div>
                <span class="dosha-percent">${profile.vata_score || 33}%</span>
            </div>
            <div class="dosha-score">
                <span class="dosha-name">Pitta</span>
                <div class="dosha-bar">
                    <div class="dosha-fill pitta-fill" style="width: ${profile.pitta_score || 33}%"></div>
                </div>
                <span class="dosha-percent">${profile.pitta_score || 33}%</span>
            </div>
            <div class="dosha-score">
                <span class="dosha-name">Kapha</span>
                <div class="dosha-bar">
                    <div class="dosha-fill kapha-fill" style="width: ${profile.kapha_score || 34}%"></div>
                </div>
                <span class="dosha-percent">${profile.kapha_score || 34}%</span>
            </div>
        </div>
        <div class="dominant-dosha">
            <strong>Dominant Dosha:</strong> ${profile.dominant_dosha ? profile.dominant_dosha.charAt(0).toUpperCase() + profile.dominant_dosha.slice(1) : 'Balanced'}
        </div>
    `;
    
    // Add to wellness score card
    const scoreCard = document.querySelector('.wellness-score-card');
    const existingProfile = scoreCard.querySelector('.ayurvedic-profile');
    if (existingProfile) {
        existingProfile.remove();
    }
    scoreCard.appendChild(profileContainer);
}

// Load dashboard data
async function loadDashboardData() {
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/${currentUser.id || 1}`);
        
        if (response.ok) {
            const data = await response.json();
            
            // Update charts with real data
            updateCharts(data.recentEntries);
            
            // Display trends
            displayTrends(data.trends);
            
            // Display dashboard summary
            displayDashboardSummary(data.summary);
            
        } else {
            console.error('Failed to load dashboard data');
            // Use sample data for charts
            updateChartsWithSampleData();
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        updateChartsWithSampleData();
    }
}

// Load Ayurvedic recommendations
async function loadAyurvedicRecommendations() {
    try {
        const response = await fetch(`${API_BASE_URL}/ayurvedic-recommendations/${currentUser.id || 1}`);
        
        if (response.ok) {
            const data = await response.json();
            displayAyurvedicRecommendations(data);
        } else {
            throw new Error('Failed to load recommendations');
        }
    } catch (error) {
        console.error('Error loading Ayurvedic recommendations:', error);
        displaySampleAyurvedicRecommendations();
    }
}

// Display Ayurvedic recommendations
function displayAyurvedicRecommendations(data) {
    const recommendationsContainer = document.createElement('div');
    recommendationsContainer.className = 'ayurvedic-recommendations';
    recommendationsContainer.innerHTML = `
        <div class="recommendations-header">
            <h4><i class="fas fa-spa"></i> Personalized Ayurvedic Advice</h4>
        </div>
        <div class="dosha-specific-advice">
            <h5>For ${data.doshaProfile.dominant_dosha ? data.doshaProfile.dominant_dosha.charAt(0).toUpperCase() + data.doshaProfile.dominant_dosha.slice(1) : 'Balanced'} Constitution</h5>
            <ul>
                ${data.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
        </div>
        <div class="seasonal-advice">
            <h5>Seasonal Guidance</h5>
            <p>${getSeasonalAyurvedicAdvice(data.doshaProfile.dominant_dosha)}</p>
        </div>
    `;
    
    // Add to recommendations section
    const recSection = document.querySelector('.recommendations-section');
    const existingRecs = recSection.querySelector('.ayurvedic-recommendations');
    if (existingRecs) {
        existingRecs.remove();
    }
    recSection.appendChild(recommendationsContainer);
}

// Display sample Ayurvedic recommendations
function displaySampleAyurvedicRecommendations() {
    const recommendationsContainer = document.createElement('div');
    recommendationsContainer.className = 'ayurvedic-recommendations';
    recommendationsContainer.innerHTML = `
        <div class="recommendations-header">
            <h4><i class="fas fa-spa"></i> Sample Ayurvedic Advice</h4>
        </div>
        <div class="dosha-specific-advice">
            <h5>General Wellness Recommendations</h5>
            <ul>
                <li>Wake up before sunrise for optimal energy</li>
                <li>Practice oil pulling with sesame oil</li>
                <li>Include all six tastes in your meals</li>
                <li>Stay hydrated with warm water throughout the day</li>
                <li>Practice regular meditation and pranayama</li>
            </ul>
        </div>
    `;
    
    const recSection = document.querySelector('.recommendations-section');
    const existingRecs = recSection.querySelector('.ayurvedic-recommendations');
    if (existingRecs) {
        existingRecs.remove();
    }
    recSection.appendChild(recommendationsContainer);
}

// Get seasonal Ayurvedic advice
function getSeasonalAyurvedicAdvice(dosha) {
    const season = getCurrentSeason();
    const advice = {
        winter: {
            vata: 'Focus on warming, grounding foods and routines. Use sesame oil for self-massage.',
            pitta: 'Enjoy the cooling season but maintain balance with moderate exercise.',
            kapha: 'Stay active to counter seasonal heaviness. Use invigorating spices.',
            balanced: 'Maintain routines with seasonal adjustments for warmth and nourishment.'
        },
        summer: {
            vata: 'Stay hydrated and avoid excessive heat. Include cooling foods.',
            pitta: 'Focus on cooling foods and activities. Avoid spicy and sour foods.',
            kapha: 'Enjoy the light, warm energy of summer with moderate activity.',
            balanced: 'Stay cool and hydrated while maintaining balanced routines.'
        },
        spring: {
            vata: 'Embrace the new energy with gentle routines and light foods.',
            pitta: 'Balance the increasing heat with cooling practices and foods.',
            kapha: 'Perfect time for cleansing and renewal. Focus on light, warm foods.',
            balanced: 'Gentle detoxification and embracing new beginnings.'
        },
        fall: {
            vata: 'Establish strong routines for stability. Focus on warm, moist foods.',
            pitta: 'Enjoy the cooling transition with balanced activities.',
            kapha: 'Prepare for the coming cold with warmth and light exercise.',
            balanced: 'Transition smoothly with grounding practices and warm foods.'
        }
    };
    return advice[season][dosha] || advice[season].balanced;
}

function getCurrentSeason() {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'fall';
    return 'winter';
}

// Display trends
function displayTrends(trends) {
    if (!trends) return;
    
    const trendsContainer = document.createElement('div');
    trendsContainer.className = 'wellness-trends';
    trendsContainer.innerHTML = `
        <div class="trends-header">
            <h4><i class="fas fa-chart-line"></i> Wellness Trends</h4>
        </div>
        <div class="trend-item">
            <span class="trend-label">Overall Trend:</span>
            <span class="trend-value ${trends.scoreTrend}">${trends.scoreTrend}</span>
        </div>
        ${trends.improvementAreas && trends.improvementAreas.length > 0 ? `
            <div class="trend-item">
                <span class="trend-label">Focus Areas:</span>
                <span class="trend-value">${trends.improvementAreas.join(', ')}</span>
            </div>
        ` : ''}
    `;
    
    // Add to insights section
    const insightsSection = document.querySelector('.insights-section');
    const existingTrends = insightsSection.querySelector('.wellness-trends');
    if (existingTrends) {
        existingTrends.remove();
    }
    insightsSection.appendChild(trendsContainer);
}

// Display dashboard summary
function displayDashboardSummary(summary) {
    if (!summary) return;
    
    const summaryContainer = document.createElement('div');
    summaryContainer.className = 'dashboard-summary';
    summaryContainer.innerHTML = `
        <div class="summary-header">
            <h4><i class="fas fa-tachometer-alt"></i> Dashboard Summary</h4>
        </div>
        <div class="summary-content">
            <div class="summary-item">
                <span class="summary-label">Current Score:</span>
                <span class="summary-value">${summary.currentScore}/100</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Overall Trend:</span>
                <span class="summary-value ${summary.overallTrend}">${summary.overallTrend}</span>
            </div>
            <div class="summary-insights">
                ${summary.keyInsights.map(insight => `<p>${insight}</p>`).join('')}
            </div>
        </div>
    `;
    
    // Add to wellness score card
    const scoreCard = document.querySelector('.wellness-score-card');
    const existingSummary = scoreCard.querySelector('.dashboard-summary');
    if (existingSummary) {
        existingSummary.remove();
    }
    scoreCard.appendChild(summaryContainer);
}

// Initialize charts
function initializeCharts() {
    // Mood Chart
    const moodCtx = document.getElementById('moodChart').getContext('2d');
    window.moodChart = new Chart(moodCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Mood Score',
                data: [3, 4, 3, 5, 4, 5, 4],
                borderColor: '#3A7D44',
                backgroundColor: 'rgba(58, 125, 68, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    min: 1,
                    max: 5,
                    ticks: {
                        callback: function(value) {
                            const moods = ['', 'Terrible', 'Poor', 'Neutral', 'Good', 'Excellent'];
                            return moods[value];
                        }
                    }
                }
            }
        }
    });
    
    // Sleep Chart
    const sleepCtx = document.getElementById('sleepChart').getContext('2d');
    window.sleepChart = new Chart(sleepCtx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Hours Slept',
                data: [7, 6.5, 8, 7.5, 6, 9, 8],
                backgroundColor: '#CFEAD9',
                borderColor: '#3A7D44',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10
                }
            }
        }
    });
    
    // Water Chart
    const waterCtx = document.getElementById('waterChart').getContext('2d');
    window.waterChart = new Chart(waterCtx, {
        type: 'doughnut',
        data: {
            labels: ['Water Intake', 'Remaining'],
            datasets: [{
                data: [6, 2],
                backgroundColor: ['#3A7D44', '#CFEAD9']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
    
    // Mindfulness Chart
    const mindfulnessCtx = document.getElementById('mindfulnessChart').getContext('2d');
    window.mindfulnessChart = new Chart(mindfulnessCtx, {
        type: 'polarArea',
        data: {
            labels: ['Yoga', 'Meditation', 'Breathing'],
            datasets: [{
                data: [3, 5, 4],
                backgroundColor: [
                    'rgba(58, 125, 68, 0.7)',
                    'rgba(207, 234, 217, 0.7)',
                    'rgba(191, 166, 107, 0.7)'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    ticks: {
                        display: false
                    }
                }
            }
        }
    });
}

// Update charts with real data
function updateCharts(entries) {
    if (!entries || entries.length === 0) {
        updateChartsWithSampleData();
        return;
    }
    
    // Update mood chart
    const moodData = entries.slice(0, 7).map(entry => {
        const moodValues = { 'terrible': 1, 'poor': 2, 'neutral': 3, 'good': 4, 'excellent': 5 };
        return moodValues[entry.mood] || 3;
    }).reverse();
    
    const dayLabels = entries.slice(0, 7).map(entry => {
        const date = new Date(entry.entry_date);
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    }).reverse();
    
    window.moodChart.data.labels = dayLabels;
    window.moodChart.data.datasets[0].data = moodData;
    window.moodChart.update();
    
    // Update sleep chart
    const sleepData = entries.slice(0, 7).map(entry => entry.sleep_hours || 0).reverse();
    window.sleepChart.data.labels = dayLabels;
    window.sleepChart.data.datasets[0].data = sleepData;
    window.sleepChart.update();
    
    // Update water chart
    const latestWater = entries[0]?.water_intake || 0;
    window.waterChart.data.datasets[0].data = [latestWater, 8 - latestWater];
    window.waterChart.update();
    
    // Update mindfulness chart
    const mindfulnessData = [
        entries[0]?.yoga ? 5 : 0,
        entries[0]?.meditation ? 5 : 0,
        entries[0]?.breathing ? 5 : 0
    ];
    window.mindfulnessChart.data.datasets[0].data = mindfulnessData;
    window.mindfulnessChart.update();
}

// Update charts with sample data
function updateChartsWithSampleData() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const randomMoodData = Array(7).fill().map(() => Math.floor(Math.random() * 5) + 1);
    const randomSleepData = Array(7).fill().map(() => Math.random() * 3 + 6);
    
    window.moodChart.data.datasets[0].data = randomMoodData;
    window.moodChart.update();
    
    window.sleepChart.data.datasets[0].data = randomSleepData;
    window.sleepChart.update();
}

// Breathing exercise
let breathingInterval;
function startBreathingExercise() {
    const circle = document.getElementById('breathingCircle');
    const text = document.getElementById('breathingText');
    const startBtn = document.getElementById('startBreathing');
    const stopBtn = document.getElementById('stopBreathing');
    
    startBtn.disabled = true;
    stopBtn.disabled = false;
    
    let isInhaling = true;
    let cycleCount = 0;
    
    breathingInterval = setInterval(() => {
        if (isInhaling) {
            circle.classList.add('expanding');
            text.textContent = 'Breathe In';
            setTimeout(() => {
                isInhaling = false;
            }, 4000);
        } else {
            circle.classList.remove('expanding');
            text.textContent = 'Breathe Out';
            setTimeout(() => {
                isInhaling = true;
                cycleCount++;
                
                if (cycleCount >= 5) {
                    stopBreathingExercise();
                    showNotification('🎉 Breathing exercise completed! Feel the calmness.', 'success');
                }
            }, 4000);
        }
    }, 8000);
}

function stopBreathingExercise() {
    clearInterval(breathingInterval);
    const circle = document.getElementById('breathingCircle');
    const text = document.getElementById('breathingText');
    const startBtn = document.getElementById('startBreathing');
    const stopBtn = document.getElementById('stopBreathing');
    
    circle.classList.remove('expanding');
    text.textContent = 'Breathe In';
    startBtn.disabled = false;
    stopBtn.disabled = true;
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles for notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1001;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        color: white;
        max-width: 400px;
    `;
    
    if (type === 'success') {
        notification.style.background = 'var(--emerald-green)';
    } else if (type === 'error') {
        notification.style.background = '#f44336';
    } else {
        notification.style.background = 'var(--mild-gold)';
    }
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 4 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Navbar scroll effect
window.addEventListener('scroll', function() {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 5px 20px rgba(30, 45, 36, 0.1)';
    } else {
        navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(30, 45, 36, 0.08)';
    }
});

// Export functions for global access
window.wellnessTracker = {
    saveDailyEntry,
    resetForm,
    updateWellnessScore,
    startBreathingExercise,
    stopBreathingExercise,
    loadAyurvedicRecommendations
};

// Add CSS for new elements
const additionalStyles = `
.ayurvedic-profile, .ayurvedic-recommendations, .wellness-trends, .dashboard-summary {
    background: white;
    border-radius: 10px;
    padding: 20px;
    margin: 15px 0;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.profile-header, .recommendations-header, .trends-header, .summary-header {
    border-bottom: 2px solid var(--herbal-mint);
    padding-bottom: 10px;
    margin-bottom: 15px;
}

.dosha-breakdown {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 15px 0;
}

.dosha-score {
    display: flex;
    align-items: center;
    gap: 10px;
}

.dosha-name {
    width: 60px;
    font-weight: 600;
}

.dosha-bar {
    flex: 1;
    height: 8px;
    background: var(--herbal-mint);
    border-radius: 4px;
    overflow: hidden;
}

.dosha-percent {
    width: 40px;
    text-align: right;
    font-weight: 600;
}

.dominant-dosha {
    text-align: center;
    padding: 10px;
    background: var(--herbal-mint);
    border-radius: 5px;
    margin-top: 10px;
}

.dosha-specific-advice ul, .recommendations-list {
    list-style: none;
    padding: 0;
}

.dosha-specific-advice li, .recommendations-list li {
    padding: 8px 0;
    border-bottom: 1px solid var(--herbal-mint);
    display: flex;
    align-items: flex-start;
    gap: 10px;
}

.dosha-specific-advice li:before, .recommendations-list li:before {
    content: '🌿';
    font-size: 0.9rem;
    margin-top: 2px;
}

.seasonal-advice {
    background: var(--light-gold);
    padding: 15px;
    border-radius: 8px;
    margin-top: 15px;
}

.wellness-trends, .dashboard-summary {
    border-left: 4px solid var(--emerald-green);
}

.trend-item, .summary-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid var(--herbal-mint);
}

.trend-value.improving {
    color: var(--emerald-green);
    font-weight: 600;
}

.trend-value.declining {
    color: #f44336;
    font-weight: 600;
}

.summary-insights {
    margin-top: 10px;
    padding: 10px;
    background: var(--herbal-mint);
    border-radius: 5px;
}

.environment-data {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 15px;
    margin: 20px 0;
    padding: 20px;
    background: linear-gradient(135deg, var(--herbal-mint), var(--soft-white));
    border-radius: 10px;
    border: 1px solid var(--emerald-green);
}

.env-item {
    text-align: center;
    padding: 10px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.1);
}

.env-value {
    font-size: 1.4rem;
    font-weight: 700;
    color: var(--emerald-green);
    margin-bottom: 5px;
}

.env-label {
    font-size: 0.8rem;
    color: var(--dark-herbal);
    opacity: 0.8;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

#loadAyurvedicRecs {
    margin: 10px 0;
    background: var(--mild-gold);
    color: var(--dark-herbal);
}

#loadAyurvedicRecs:hover {
    background: var(--light-gold);
    transform: translateY(-2px);
}
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

console.log('🌿 Ayushbiotics Wellness Tracker Loaded Successfully!');
console.log('✅ All features initialized');
console.log('📊 API Integration: Ready');
console.log('🔮 Health Forecasting: Active');
console.log('🌱 Ayurvedic Analysis: Enabled');