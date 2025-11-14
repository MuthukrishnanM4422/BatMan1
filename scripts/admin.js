// admin.js - UPDATED WITH 25-SECOND QUESTIONS AND ENHANCED SOUNDS
class GameAdmin {
    constructor() {
        this.currentGame = null;
        this.questions = [];
        this.players = {};
        this.currentQuestionIndex = -1;
        this.gameState = 'waiting';
        this.timer = null;
        this.timeLeft = 0;
        this.questionResults = [];
        this.autoEndTimer = null;
        this.questionStartTime = null;
        this.elapsedTime = 0;
        this.lastTickTime = 0;
        
        this.init();
    }

    async init() {
        console.log('🎮 Initializing Game Admin...');
        
        // Wait for Firebase to be ready
        let retryCount = 0;
        const maxRetries = 10;
        
        while (retryCount < maxRetries) {
            if (window.sharedStorage && 
                typeof window.sharedStorage.waitForInitialization === 'function' &&
                typeof window.sharedStorage.listenToData === 'function') {
                console.log('✅ sharedStorage is ready with all methods');
                break;
            }
            
            console.log(`⏳ Waiting for sharedStorage... (attempt ${retryCount + 1}/${maxRetries})`);
            await new Promise(resolve => setTimeout(resolve, 1000));
            retryCount++;
        }
        
        if (retryCount >= maxRetries) {
            console.error('❌ sharedStorage not available after maximum retries');
            alert('System initialization failed. Please refresh the page.');
            return;
        }
        
        try {
            await window.sharedStorage.waitForInitialization();
            console.log('✅ Firebase ready, setting up admin...');
        } catch (error) {
            console.error('❌ Error waiting for Firebase:', error);
        }
        
        await this.setupEventListeners();
        await this.loadExistingGame();
        console.log('✅ Game Admin fully initialized');
    }

    async setupEventListeners() {
        console.log('🔧 Setting up event listeners...');
        await new Promise(resolve => setTimeout(resolve, 500));
        
        this.setupPlayerListeners();
        this.setupAnswerListeners();
    }

    setupPlayerListeners() {
        console.log('👥 Setting up player listeners...');
        
        if (window.sharedStorage && typeof window.sharedStorage.listenToData === 'function') {
            try {
                window.sharedStorage.listenToData('games', (games) => {
                    if (!games) return;
                    
                    const currentGamePin = this.currentGame?.pin;
                    if (currentGamePin && games[currentGamePin]) {
                        this.players = games[currentGamePin].players || {};
                        this.updatePlayersDisplay();
                        this.updateLeaderboard();
                        this.updatePlayersTabLeaderboard();
                    }
                });
                console.log('✅ Player listeners setup successfully');
            } catch (error) {
                console.error('❌ Error setting up player listeners:', error);
            }
        } else {
            setTimeout(() => this.setupPlayerListeners(), 1000);
        }
    }

    setupAnswerListeners() {
        console.log('📝 Setting up answer listeners...');
        
        if (window.sharedStorage && typeof window.sharedStorage.listenToData === 'function') {
            try {
                window.sharedStorage.listenToData(`games/${this.currentGame?.pin}/currentQuestion/answers`, (answers) => {
                    if (answers && this.gameState === 'playing') {
                        this.updateAnswerStats(answers);
                        
                        // Auto-end question when all players have answered
                        this.checkAllPlayersAnswered(answers);
                    }
                });
                console.log('✅ Answer listeners setup successfully');
            } catch (error) {
                console.error('❌ Error setting up answer listeners:', error);
            }
        } else {
            setTimeout(() => this.setupAnswerListeners(), 1000);
        }
    }

    // Update players tab leaderboard
    updatePlayersTabLeaderboard() {
        const leaderboardContainer = document.getElementById('players-leaderboard');
        const players = Object.values(this.players).sort((a, b) => (b.score || 0) - (a.score || 0));
        
        if (players.length === 0) {
            leaderboardContainer.innerHTML = '<p class="no-data">No players yet</p>';
            return;
        }

        leaderboardContainer.innerHTML = `
            <h4>🏆 Current Overall Leaderboard</h4>
            ${players.map((player, index) => {
                let medal = '';
                if (index === 0) medal = '🥇';
                else if (index === 1) medal = '🥈';
                else if (index === 2) medal = '🥉';
                
                const performance = this.getPlayerQuestionPerformance(player.id);
                const performanceText = performance ? `<br><small>${performance.correct}/${performance.total} correct</small>` : '';
                const lastAnswerTime = player.lastAnswer ? `<br><small>Last: ${this.formatTime(player.lastAnswer.responseTime)}</small>` : '';
                
                return `
                    <div class="leaderboard-item ${index < 3 ? 'top-three' : ''}">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span class="position">${medal} ${index + 1}</span>
                            <span>${player.name}${performanceText}${lastAnswerTime}</span>
                        </div>
                        <div style="font-weight: bold;">${player.score || 0} pts</div>
                    </div>
                `;
            }).join('')}
            
            ${this.questionResults.length > 0 ? `
                <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #333;">
                    <h5>📋 Game Progress:</h5>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 10px;">
                        <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                            <div style="font-size: 1.5em; color: var(--primary);">${this.currentQuestionIndex + 1}</div>
                            <div>Current Question</div>
                        </div>
                        <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                            <div style="font-size: 1.5em; color: var(--info);">${this.questions.length}</div>
                            <div>Total Questions</div>
                        </div>
                        <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                            <div style="font-size: 1.5em; color: var(--success);">${players.length}</div>
                            <div>Total Players</div>
                        </div>
                    </div>
                </div>
            ` : ''}
        `;
        
        this.updateCurrentQuestionResults();
        this.updateGameProgress();
        this.updatePlayersQuestionResults();
    }

    // Update current question results in players tab
    updateCurrentQuestionResults() {
        const resultsContainer = document.getElementById('current-question-results');
        const resultsCard = document.getElementById('current-question-results-card');
        
        if (this.currentQuestionIndex >= 0 && this.questionResults.length > this.currentQuestionIndex) {
            const currentResult = this.questionResults[this.currentQuestionIndex];
            const correctPlayers = currentResult.playerResults.filter(p => p.correct);
            
            resultsCard.style.display = 'block';
            resultsContainer.innerHTML = `
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin: 15px 0;">
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--primary);">${currentResult.answeredPlayers}</div>
                        <div>Players Answered</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--success);">${correctPlayers.length}</div>
                        <div>Correct Answers</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--danger);">${currentResult.answeredPlayers - correctPlayers.length}</div>
                        <div>Incorrect Answers</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--warning);">${Math.round((correctPlayers.length / currentResult.answeredPlayers) * 100) || 0}%</div>
                        <div>Accuracy Rate</div>
                    </div>
                </div>
                
                <h5>Top Performers This Question:</h5>
                <div class="leaderboard">
                    ${currentResult.playerResults.slice(0, 5).map((player, index) => {
                        let medal = '';
                        if (index === 0 && player.points > 0) medal = '🥇';
                        else if (index === 1 && player.points > 0) medal = '🥈';
                        else if (index === 2 && player.points > 0) medal = '🥉';
                        
                        return `
                            <div class="leaderboard-item ${index < 3 && player.points > 0 ? 'top-three' : ''}">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <span class="position">${medal} ${index + 1}</span>
                                    <span>${player.playerName}</span>
                                </div>
                                <div>
                                    ${player.points > 0 ? 
                                        `<span style="color: var(--success)">+${player.points}</span>` : 
                                        `<span style="color: var(--danger)">0</span>`
                                    }
                                    ${player.timeBonus > 0 ? `<small style="color: var(--warning)">(+${player.timeBonus} time bonus)</small>` : ''}
                                    ${player.correct ? '✅' : '❌'}
                                    <br><small>Time: ${this.formatTime(player.responseTime)}</small>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `;
        } else {
            resultsCard.style.display = 'none';
            resultsContainer.innerHTML = '<p class="no-data">No question active or results available</p>';
        }
    }

    // Update game progress in players tab
    updateGameProgress() {
        const progressContainer = document.getElementById('game-progress');
        const progressCard = document.getElementById('game-progress-card');
        
        if (this.gameState === 'playing' || this.gameState === 'finished') {
            progressCard.style.display = 'block';
            const totalQuestions = this.questions.length;
            const completedQuestions = this.currentQuestionIndex + 1;
            const progressPercentage = totalQuestions > 0 ? Math.round((completedQuestions / totalQuestions) * 100) : 0;
            
            progressContainer.innerHTML = `
                <div style="margin: 15px 0;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>Game Progress:</span>
                        <span><strong>${completedQuestions}/${totalQuestions}</strong> questions (${progressPercentage}%)</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercentage}%; background: var(--primary);"></div>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; margin-top: 15px;">
                    <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.3em; color: var(--primary);">${Object.keys(this.players).length}</div>
                        <div>Players</div>
                    </div>
                    <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.3em; color: var(--success);">${completedQuestions}</div>
                        <div>Completed</div>
                    </div>
                    <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.3em; color: var(--info);">${totalQuestions - completedQuestions}</div>
                        <div>Remaining</div>
                    </div>
                </div>
            `;
        } else {
            progressCard.style.display = 'none';
            progressContainer.innerHTML = '<p class="no-data">Game not started</p>';
        }
    }

    // Update question results bar in players tab (same as results tab)
    updatePlayersQuestionResults() {
        const resultsContainer = document.getElementById('players-question-results');
        const resultsCard = document.getElementById('players-question-results-card');
        
        if (this.questionResults.length > 0) {
            resultsCard.style.display = 'block';
            resultsContainer.innerHTML = this.questionResults.map((result, qIndex) => {
                const correctPercentage = result.answeredPlayers > 0 ? Math.round((result.playerResults.filter(p => p.correct).length / result.answeredPlayers) * 100) : 0;
                return `
                    <details style="margin: 10px 0; background: #2a2a2a; padding: 15px; border-radius: 8px;">
                        <summary style="font-weight: bold; cursor: pointer;">
                            Question ${qIndex + 1}: ${result.questionText}
                            <span style="float: right; color: var(--${correctPercentage >= 70 ? 'success' : correctPercentage >= 40 ? 'warning' : 'danger'});">
                                ${correctPercentage}% correct
                            </span>
                        </summary>
                        <div style="margin-top: 10px;">
                            <p><strong>Correct Answer:</strong> ${String.fromCharCode(65 + result.correctAnswer)}. ${result.correctAnswerText}</p>
                            <p><strong>Players Correct:</strong> ${result.playerResults.filter(p => p.correct).length} / ${result.answeredPlayers}</p>
                            <div class="leaderboard" style="margin-top: 10px;">
                                ${result.playerResults.slice(0, 3).map((player, pIndex) => `
                                    <div class="leaderboard-item ${pIndex < 3 ? 'top-three' : ''}" style="padding: 10px;">
                                        <div>${pIndex + 1}. ${player.playerName}</div>
                                        <div>+${player.points} pts ${player.timeBonus > 0 ? `(+${player.timeBonus} time)` : ''}</div>
                                        <div><small>Time: ${this.formatTime(player.responseTime)}</small></div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </details>
                `;
            }).join('');
        } else {
            resultsCard.style.display = 'none';
            resultsContainer.innerHTML = '<p class="no-data">No question results available yet</p>';
        }
    }

    // Check if all players have answered
    checkAllPlayersAnswered(answers) {
        if (!this.currentGame || !this.players) return;
        
        const totalPlayers = Object.keys(this.players).length;
        const answeredPlayers = Object.keys(answers).length;
        
        console.log(`📊 Answer progress: ${answeredPlayers}/${totalPlayers} players answered`);
        
        // Update progress in UI
        this.updateAnswerProgress(answeredPlayers, totalPlayers);
        
        // If all players have answered, auto-end the question
        if (answeredPlayers >= totalPlayers && totalPlayers > 0) {
            console.log('🎯 All players have answered! Auto-ending question...');
            if (this.autoEndTimer) {
                clearTimeout(this.autoEndTimer);
            }
            // Wait 1 second to show the progress reached 100%
            this.autoEndTimer = setTimeout(() => {
                this.endQuestion();
            }, 1000);
        }
    }

    // Update answer progress display
    updateAnswerProgress(answered, total) {
        const progressElement = document.getElementById('answer-progress');
        if (!progressElement) return;
        
        const percentage = total > 0 ? Math.round((answered / total) * 100) : 0;
        progressElement.innerHTML = `
            <div style="margin: 15px 0; padding: 15px; background: #2a2a2a; border-radius: 10px; border: 2px solid var(--primary);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>📊 Answer Progress:</span>
                    <span><strong>${answered}/${total}</strong> players (${percentage}%)</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%; background: var(--primary);"></div>
                </div>
                ${percentage === 100 ? '<div style="color: var(--success); margin-top: 8px; font-weight: bold;">✅ All players answered! Moving to next question...</div>' : ''}
            </div>
        `;
    }

    async createNewGame() {
        const gameName = document.getElementById('game-name').value.trim();
        if (!gameName) {
            alert('Please enter a game name');
            return;
        }

        if (!window.sharedStorage || typeof window.sharedStorage.generateGamePin !== 'function') {
            alert('System not ready yet. Please wait a moment and try again.');
            return;
        }

        const gamePin = window.sharedStorage.generateGamePin();
        
        this.currentGame = {
            pin: gamePin,
            name: gameName,
            created: Date.now(),
            state: 'waiting',
            players: {},
            questions: [],
            currentQuestion: null
        };

        try {
            await window.sharedStorage.writeData(`games/${gamePin}`, this.currentGame);
            
            document.getElementById('current-game-pin').textContent = gamePin;
            document.getElementById('share-pin-input').value = gamePin;
            document.getElementById('game-info').innerHTML = `
                <p><strong>Game:</strong> ${gameName}</p>
                <p><strong>Created:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>Status:</strong> <span class="status-waiting">Waiting for players</span></p>
            `;

            this.questions = [];
            this.questionResults = [];
            this.updateQuestionsDisplay();
            
            console.log(`🎮 Game created: ${gameName} (PIN: ${gamePin})`);
            alert(`🎮 Game Created!\n\nGame PIN: ${gamePin}\n\nShare this PIN with players on any device!`);
            
        } catch (error) {
            console.error('❌ Failed to create game:', error);
            alert('Failed to create game. Please check your connection.');
        }
    }

    async addQuestion() {
        if (!this.currentGame) {
            alert('Please create a game first');
            return;
        }

        const questionText = document.getElementById('question-text').value.trim();
        const options = [
            document.getElementById('option1').value.trim(),
            document.getElementById('option2').value.trim(),
            document.getElementById('option3').value.trim(),
            document.getElementById('option4').value.trim()
        ];
        const correctAnswer = parseInt(document.getElementById('correct-answer').value);
        const storeCorrectAnswer = correctAnswer - 1; // Convert to 0-based index
        const timeLimit = parseInt(document.getElementById('time-limit').value);

        if (!questionText || options.some(opt => !opt)) {
            alert('Please fill in all fields');
            return;
        }

        const question = {
            id: 'q' + Date.now(),
            text: questionText,
            options: options,
            correctAnswer: storeCorrectAnswer,
            timeLimit: timeLimit,
            added: Date.now()
        };

        this.questions.push(question);
        
        await window.sharedStorage.updateData(`games/${this.currentGame.pin}`, {
            questions: this.questions
        });

        this.updateQuestionsDisplay();
        this.clearQuestionForm();
        
        console.log(`❓ Question added: ${questionText}`);
        alert('✅ Question added successfully!');
    }

    updateQuestionsDisplay() {
        const container = document.getElementById('questions-list');
        
        if (this.questions.length === 0) {
            container.innerHTML = '<p class="no-data">No questions added yet</p>';
            return;
        }

        container.innerHTML = this.questions.map((q, index) => `
            <div class="question-item">
                <h4>Question ${index + 1}: ${q.text}</h4>
                <ol type="A">
                    ${q.options.map((opt, i) => `
                        <li class="${i === q.correctAnswer ? 'correct-answer' : ''}">
                            ${opt} ${i === q.correctAnswer ? '✅' : ''}
                        </li>
                    `).join('')}
                </ol>
                <p><small>Time limit: ${q.timeLimit}s | Correct: Option ${String.fromCharCode(65 + q.correctAnswer)}</small></p>
                <button onclick="admin.removeQuestion(${index})" class="danger small">Remove</button>
            </div>
        `).join('');
    }

    clearQuestionForm() {
        document.getElementById('question-text').value = '';
        document.getElementById('option1').value = '';
        document.getElementById('option2').value = '';
        document.getElementById('option3').value = '';
        document.getElementById('option4').value = '';
        document.getElementById('correct-answer').value = '1';
        document.getElementById('time-limit').value = '25';
    }

    async removeQuestion(index) {
        if (confirm('Are you sure you want to remove this question?')) {
            this.questions.splice(index, 1);
            await window.sharedStorage.updateData(`games/${this.currentGame.pin}`, {
                questions: this.questions
            });
            this.updateQuestionsDisplay();
        }
    }

    updatePlayersDisplay() {
        const container = document.getElementById('players-list');
        const players = Object.values(this.players);
        
        if (players.length === 0) {
            container.innerHTML = '<p class="no-data">No players have joined yet</p>';
            return;
        }

        container.innerHTML = `
            <div class="player-count">👥 ${players.length} Player${players.length !== 1 ? 's' : ''} Joined</div>
            ${players.map(player => {
                const questionPerformance = this.getPlayerQuestionPerformance(player.id);
                return `
                    <div class="player-card">
                        <div class="player-name">${player.name}</div>
                        <div class="player-status ${player.status || 'waiting'}">
                            ${player.status === 'playing' ? '🎮 Playing' : '⏳ Waiting'}
                        </div>
                        <div class="player-score">Score: ${player.score || 0}</div>
                        ${questionPerformance ? `
                            <div class="player-performance">
                                <small>Correct: ${questionPerformance.correct}/${questionPerformance.total} questions</small>
                            </div>
                        ` : ''}
                        ${player.lastAnswer ? `
                            <div class="last-answer">
                                <small>Last: ${player.lastAnswer.correct ? '✅' : '❌'} (${player.lastAnswer.points} pts in ${this.formatTime(player.lastAnswer.responseTime)})</small>
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('')}
        `;
    }

    // Format time in seconds with 2 decimal places (SAME AS PLAYER)
    formatTime(milliseconds) {
        return (milliseconds / 1000).toFixed(2) + 's';
    }

    getPlayerQuestionPerformance(playerId) {
        if (!this.questionResults.length) return null;
        
        let correct = 0;
        let total = 0;
        
        this.questionResults.forEach(questionResult => {
            const playerResult = questionResult.playerResults.find(p => p.playerId === playerId);
            if (playerResult) {
                total++;
                if (playerResult.correct) correct++;
            }
        });
        
        return { correct, total };
    }

    async startGame() {
        if (!this.currentGame || this.questions.length === 0) {
            alert('Please create a game and add questions first');
            return;
        }

        if (Object.keys(this.players).length === 0) {
            alert('No players have joined yet');
            return;
        }

        this.gameState = 'playing';
        this.currentQuestionIndex = -1;
        this.questionResults = [];

        // Clear any existing stop signal
        await window.sharedStorage.deleteData(`games/${this.currentGame.pin}/stopSignal`);

        // Update game state to playing FIRST
        await window.sharedStorage.updateData(`games/${this.currentGame.pin}`, {
            state: 'playing',
            startTime: Date.now()
        });

        document.getElementById('start-btn').classList.add('hidden');
        document.getElementById('next-btn').classList.remove('hidden');
        document.getElementById('end-btn').classList.remove('hidden');

        // Play game start sound
        if (typeof playGameStartSound === 'function') {
            playGameStartSound();
        }

        // Speak game start announcement if TTS is enabled
        if (typeof window.ttsEnabled === 'function' && window.ttsEnabled()) {
            setTimeout(() => {
                speakText("Game starting! Get ready for the first question.");
            }, 500);
        }

        // Then immediately start the first question
        await this.nextQuestion();
    }

    async nextQuestion() {
        this.currentQuestionIndex++;
        
        // Check if all questions completed
        if (this.currentQuestionIndex >= this.questions.length) {
            await this.endGame();
            return;
        }

        const question = this.questions[this.currentQuestionIndex];
        this.timeLeft = question.timeLimit;
        this.questionStartTime = Date.now();
        this.elapsedTime = 0;

        console.log(`🎯 Starting question ${this.currentQuestionIndex + 1}:`, question);

        // Clear previous answers
        await window.sharedStorage.updateData(`games/${this.currentGame.pin}/currentQuestion/answers`, {});

        // Create question data with proper structure
        const questionData = {
            index: this.currentQuestionIndex,
            question: question,
            startTime: this.questionStartTime,
            timeLimit: question.timeLimit,
            answers: {}
        };

        // Update currentQuestion path
        await window.sharedStorage.writeData(`games/${this.currentGame.pin}/currentQuestion`, questionData);
        
        // Also update the main game data with currentQuestion
        await window.sharedStorage.updateData(`games/${this.currentGame.pin}`, {
            currentQuestion: questionData
        });

        // Update UI
        this.displayCurrentQuestion(question);
        
        // Speak the question automatically if TTS is enabled
        this.speakQuestion(question);
        
        // Play question start sound
        if (typeof playQuestionStartSound === 'function') {
            playQuestionStartSound();
        }
        
        this.startQuestionTimer();

        console.log(`🎯 Question ${this.currentQuestionIndex + 1} started and broadcasted`);
    }

    // Text-to-Speech for questions
    speakQuestion(question) {
        if (typeof window.ttsEnabled === 'function' && window.ttsEnabled()) {
            // Stop any current speech
            if (typeof stopSpeaking === 'function') {
                stopSpeaking();
            }
            
            // Speak the question after a short delay
            setTimeout(() => {
                const questionText = `Question ${this.currentQuestionIndex + 1}: ${question.text}`;
                if (typeof speakText === 'function') {
                    speakText(questionText);
                }
            }, 1000);
        }
    }

    displayCurrentQuestion(question) {
        document.getElementById('current-question-display').classList.remove('hidden');
        document.getElementById('current-question-text').textContent = question.text;
        document.getElementById('question-timer').textContent = this.formatTime(this.elapsedTime);

        const optionsContainer = document.getElementById('current-options');
        optionsContainer.innerHTML = question.options.map((option, index) => `
            <div class="option">
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${option}</span>
            </div>
        `).join('');

        // Add answer progress display
        const progressContainer = document.getElementById('answer-progress-container');
        if (progressContainer) {
            progressContainer.innerHTML = '<div id="answer-progress"></div>';
            this.updateAnswerProgress(0, Object.keys(this.players).length);
        }
    }

    startQuestionTimer() {
        if (this.timer) clearInterval(this.timer);
        
        this.timeLeft = this.questions[this.currentQuestionIndex].timeLimit;
        this.elapsedTime = 0;
        this.lastTickTime = 0;
        document.getElementById('question-timer').textContent = this.formatTime(this.elapsedTime);
        
        this.timer = setInterval(() => {
            this.timeLeft--;
            this.elapsedTime += 1000;
            
            // Play tick sound for each second (but not too frequently)
            const currentTime = Date.now();
            if (currentTime - this.lastTickTime > 800) { // Limit tick sound frequency
                if (typeof playTimerTickSound === 'function') {
                    playTimerTickSound();
                }
                this.lastTickTime = currentTime;
            }
            
            // Update timer display with elapsed time
            document.getElementById('question-timer').textContent = this.formatTime(this.elapsedTime);
            
            // Play urgent tick sound when time is running out
            if (this.timeLeft <= 5 && this.timeLeft > 0) {
                if (typeof playTimerTickSound === 'function') {
                    playTimerTickSound();
                }
                
                // Speak countdown for last 3 seconds if TTS is enabled
                if (typeof window.ttsEnabled === 'function' && window.ttsEnabled() && this.timeLeft <= 3) {
                    if (typeof speakText === 'function') {
                        speakText(this.timeLeft.toString());
                    }
                }
            }
            
            if (this.timeLeft <= 0) {
                clearInterval(this.timer);
                // Play time up sound
                if (typeof playTimeUpSound === 'function') {
                    playTimeUpSound();
                }
                this.endQuestion();
            }
        }, 1000);
    }

    async endQuestion() {
        clearInterval(this.timer);
        if (this.autoEndTimer) {
            clearTimeout(this.autoEndTimer);
            this.autoEndTimer = null;
        }
        
        await this.calculateQuestionScores();
        this.displayQuestionResults();
        
        // Play transition sound
        if (typeof playClickSound === 'function') {
            playClickSound();
        }
        
        // Auto move to next question after 1 second
        setTimeout(() => {
            this.nextQuestion();
        }, 1000);
        
        console.log(`⏰ Question ${this.currentQuestionIndex + 1} ended`);
    }

    async calculateQuestionScores() {
        const question = this.questions[this.currentQuestionIndex];
        const answersRef = `games/${this.currentGame.pin}/currentQuestion/answers`;
        const answers = await window.sharedStorage.readData(answersRef) || {};

        const questionResult = {
            questionIndex: this.currentQuestionIndex,
            questionText: question.text,
            correctAnswer: question.correctAnswer,
            correctAnswerText: question.options[question.correctAnswer],
            playerResults: [],
            totalPlayers: Object.keys(this.players).length,
            answeredPlayers: Object.keys(answers).length
        };

        Object.keys(answers).forEach(playerId => {
            const answer = answers[playerId];
            const player = this.players[playerId];
            
            if (player) {
                let points = 0;
                let timeBonus = 0;
                
                // Proper answer validation with detailed logging
                const playerAnswer = Number(answer.answer);
                const correctAnswer = Number(question.correctAnswer);
                
                console.log(`🎯 SCORING DEBUG - Player ${player.name}:`);
                console.log(`  - Player answer: ${playerAnswer} (${String.fromCharCode(65 + playerAnswer)})`);
                console.log(`  - Correct answer: ${correctAnswer} (${String.fromCharCode(65 + correctAnswer)})`);
                console.log(`  - Is correct: ${playerAnswer === correctAnswer}`);
                
                if (playerAnswer === correctAnswer) {
                    // Calculate time bonus based on how quickly they answered
                    const responseTime = answer.responseTime || (answer.submitted - this.questionStartTime);
                    const maxBonus = 500;
                    timeBonus = Math.max(0, Math.floor((1 - (responseTime / (question.timeLimit * 1000))) * maxBonus));
                    points = 1000 + timeBonus;
                    
                    player.score = (player.score || 0) + points;
                }
                
                player.lastAnswer = {
                    correct: playerAnswer === correctAnswer,
                    points: points,
                    timeBonus: timeBonus,
                    questionIndex: this.currentQuestionIndex,
                    answerGiven: playerAnswer,
                    timeLeft: answer.timeLeft,
                    responseTime: answer.responseTime || (answer.submitted - this.questionStartTime)
                };

                questionResult.playerResults.push({
                    playerId: playerId,
                    playerName: player.name,
                    answer: answer.answer,
                    correct: playerAnswer === correctAnswer,
                    points: points,
                    timeBonus: timeBonus,
                    timeLeft: answer.timeLeft,
                    responseTime: answer.responseTime || (answer.submitted - this.questionStartTime)
                });
            }
        });

        questionResult.playerResults.sort((a, b) => b.points - a.points);
        this.questionResults.push(questionResult);

        await window.sharedStorage.updateData(`games/${this.currentGame.pin}/players`, this.players);
        
        // Update players tab after calculating scores
        this.updatePlayersTabLeaderboard();
    }

    displayQuestionResults() {
        const question = this.questions[this.currentQuestionIndex];
        const resultsContainer = document.getElementById('question-results');
        
        const currentQuestionResult = this.questionResults[this.questionResults.length - 1];
        const correctPlayers = currentQuestionResult.playerResults.filter(p => p.correct);
        
        resultsContainer.innerHTML = `
            <div class="question-result">
                <h4>📊 Question ${this.currentQuestionIndex + 1} Results</h4>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 15px 0;">
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--primary);">${currentQuestionResult.answeredPlayers}</div>
                        <div>Players Answered</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--success);">${correctPlayers.length}</div>
                        <div>Correct Answers</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--danger);">${currentQuestionResult.answeredPlayers - correctPlayers.length}</div>
                        <div>Incorrect Answers</div>
                    </div>
                    <div style="text-align: center; padding: 15px; background: #2a2a2a; border-radius: 8px;">
                        <div style="font-size: 1.8em; color: var(--warning);">${Math.round((correctPlayers.length / currentQuestionResult.answeredPlayers) * 100) || 0}%</div>
                        <div>Accuracy Rate</div>
                    </div>
                </div>
                
                <p><strong>Question:</strong> ${question.text}</p>
                <p><strong>Correct Answer:</strong> ${String.fromCharCode(65 + question.correctAnswer)}. ${question.options[question.correctAnswer]}</p>
                
                <h5>🏆 Question ${this.currentQuestionIndex + 1} Leaderboard:</h5>
                <div class="leaderboard">
                    ${currentQuestionResult.playerResults.map((player, index) => {
                        let medal = '';
                        if (index === 0 && player.points > 0) medal = '🥇';
                        else if (index === 1 && player.points > 0) medal = '🥈';
                        else if (index === 2 && player.points > 0) medal = '🥉';
                        
                        return `
                            <div class="leaderboard-item ${index < 3 && player.points > 0 ? 'top-three' : ''}">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <span class="position">${medal} ${index + 1}</span>
                                    <span>${player.playerName}</span>
                                </div>
                                <div>
                                    ${player.points > 0 ? 
                                        `<span style="color: var(--success)">+${player.points}</span>` : 
                                        `<span style="color: var(--danger)">0</span>`
                                    }
                                    ${player.timeBonus > 0 ? `<small style="color: var(--warning)">(+${player.timeBonus} time bonus)</small>` : ''}
                                    ${player.correct ? '✅' : '❌'}
                                    <br><small>Time: ${this.formatTime(player.responseTime)}</small>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <h5>📈 Overall Leaderboard After Question ${this.currentQuestionIndex + 1}:</h5>
                ${this.displayOverallLeaderboard()}
            </div>
        `;
        
        this.updateLeaderboard();
    }

    displayOverallLeaderboard() {
        const players = Object.values(this.players).sort((a, b) => (b.score || 0) - (a.score || 0));
        
        if (players.length === 0) {
            return '<p class="no-data">No players yet</p>';
        }

        return players.map((player, index) => {
            let medal = '';
            if (index === 0) medal = '🥇';
            else if (index === 1) medal = '🥈';
            else if (index === 2) medal = '🥉';
            
            const performance = this.getPlayerQuestionPerformance(player.id);
            const performanceText = performance ? ` (${performance.correct}/${performance.total} correct)` : '';
            
            return `
                <div class="leaderboard-item ${index < 3 ? 'top-three' : ''}">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span class="position">${medal} ${index + 1}</span>
                        <span>${player.name}${performanceText}</span>
                    </div>
                    <div style="font-weight: bold;">${player.score || 0} pts</div>
                </div>
            `;
        }).join('');
    }

    updateLeaderboard() {
        const leaderboardContainer = document.getElementById('live-leaderboard');
        const players = Object.values(this.players).sort((a, b) => (b.score || 0) - (a.score || 0));
        
        if (players.length === 0) {
            leaderboardContainer.innerHTML = '<p class="no-data">No players yet</p>';
            return;
        }

        leaderboardContainer.innerHTML = `
            <h4>🏆 Current Overall Leaderboard</h4>
            ${players.map((player, index) => {
                let medal = '';
                if (index === 0) medal = '🥇';
                else if (index === 1) medal = '🥈';
                else if (index === 2) medal = '🥉';
                
                const performance = this.getPlayerQuestionPerformance(player.id);
                const performanceText = performance ? `<br><small>${performance.correct}/${performance.total} correct</small>` : '';
                const lastAnswerTime = player.lastAnswer ? `<br><small>Last: ${this.formatTime(player.lastAnswer.responseTime)}</small>` : '';
                
                return `
                    <div class="leaderboard-item ${index < 3 ? 'top-three' : ''}">
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span class="position">${medal} ${index + 1}</span>
                            <span>${player.name}${performanceText}${lastAnswerTime}</span>
                        </div>
                        <div style="font-weight: bold;">${player.score || 0} pts</div>
                    </div>
                `;
            }).join('')}
            
            ${this.questionResults.length > 0 ? `
                <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #333;">
                    <h5>📋 Game Progress:</h5>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 10px;">
                        <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                            <div style="font-size: 1.5em; color: var(--primary);">${this.currentQuestionIndex + 1}</div>
                            <div>Current Question</div>
                        </div>
                        <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                            <div style="font-size: 1.5em; color: var(--info);">${this.questions.length}</div>
                            <div>Total Questions</div>
                        </div>
                        <div style="text-align: center; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                            <div style="font-size: 1.5em; color: var(--success);">${players.length}</div>
                            <div>Total Players</div>
                        </div>
                    </div>
                </div>
            ` : ''}
        `;
    }

    async endGame() {
        clearInterval(this.timer);
        if (this.autoEndTimer) {
            clearTimeout(this.autoEndTimer);
            this.autoEndTimer = null;
        }
        
        this.gameState = 'finished';
        
        // Clear current question and answers when game ends
        await window.sharedStorage.updateData(`games/${this.currentGame.pin}/currentQuestion`, null);
        await window.sharedStorage.updateData(`games/${this.currentGame.pin}/currentQuestion/answers`, {});
        
        await window.sharedStorage.updateData(`games/${this.currentGame.pin}`, {
            state: 'finished',
            endTime: Date.now(),
            currentQuestion: null,
            finalResults: {
                players: this.players,
                questionResults: this.questionResults,
                finalLeaderboard: Object.values(this.players).sort((a, b) => (b.score || 0) - (a.score || 0)),
                gameDuration: Math.round((Date.now() - this.currentGame.startTime) / 1000)
            }
        });

        document.getElementById('next-btn').classList.add('hidden');
        document.getElementById('end-btn').classList.add('hidden');
        
        // Send stop signal to all players
        try {
            await window.sharedStorage.updateData(`games/${this.currentGame.pin}/stopSignal`, { stopped: true, ts: Date.now() });
            console.log('⛳ Admin: stopSignal sent to all players');
        } catch(err) {
            console.error('❌ Failed to set stopSignal', err);
        }
        
        this.showFinalResults();
        
        // Speak game completion if TTS is enabled
        if (typeof window.ttsEnabled === 'function' && window.ttsEnabled()) {
            setTimeout(() => {
                speakText("Game completed! Thank you for playing.");
            }, 1000);
        }
        
        alert('🏆 Game Ended! Final results are available.');
        console.log('🏁 Game ended');
    }

    showFinalResults() {
        const players = Object.values(this.players).sort((a, b) => (b.score || 0) - (a.score || 0));
        const resultsContainer = document.getElementById('live-leaderboard');
        
        const totalPossiblePoints = this.questions.length * 2000;
        const averageScore = players.length > 0 ? Math.round(players.reduce((sum, p) => sum + (p.score || 0), 0) / players.length) : 0;
        
        resultsContainer.innerHTML = `
            <h3>🏆 FINAL RESULTS</h3>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 20px 0;">
                <div style="text-align: center; padding: 20px; background: #2a2a2a; border-radius: 10px; border: 2px solid var(--primary);">
                    <div style="font-size: 2.5em; color: var(--primary);">${this.questions.length}</div>
                    <div>Total Questions</div>
                </div>
                <div style="text-align: center; padding: 20px; background: #2a2a2a; border-radius: 10px; border: 2px solid var(--success);">
                    <div style="font-size: 2.5em; color: var(--success);">${players.length}</div>
                    <div>Total Players</div>
                </div>
                <div style="text-align: center; padding: 20px; background: #2a2a2a; border-radius: 10px; border: 2px solid var(--info);">
                    <div style="font-size: 2.5em; color: var(--info);">${averageScore}</div>
                    <div>Average Score</div>
                </div>
                <div style="text-align: center; padding: 20px; background: #2a2a2a; border-radius: 10px; border: 2px solid var(--warning);">
                    <div style="font-size: 2.5em; color: var(--warning);">${Math.round(this.currentGame.endTime - this.currentGame.startTime) / 1000}s</div>
                    <div>Game Duration</div>
                </div>
            </div>
            
            <div class="final-results">
                ${players.map((player, index) => {
                    let medal = '';
                    if (index === 0) medal = '🥇';
                    else if (index === 1) medal = '🥈';
                    else if (index === 2) medal = '🥉';
                    
                    const performance = this.getPlayerQuestionPerformance(player.id);
                    const performanceText = performance ? ` (${performance.correct}/${performance.total} correct)` : '';
                    const percentage = totalPossiblePoints > 0 ? Math.round((player.score / totalPossiblePoints) * 100) : 0;
                    
                    return `
                        <div class="leaderboard-item ${index < 3 ? 'top-three' : ''}" style="margin: 10px 0; padding: 20px;">
                            <div style="display: flex; align-items: center; gap: 15px;">
                                <span class="position" style="font-size: 1.5em;">${medal} ${index + 1}</span>
                                <div style="flex: 1;">
                                    <div style="font-size: 1.2em; font-weight: bold;">${player.name}</div>
                                    <div style="color: var(--text-secondary);">
                                        ${player.score || 0} points${performanceText}
                                        <div style="margin-top: 5px;">
                                            <div class="progress-bar">
                                                <div class="progress-fill" style="width: ${percentage}%; background: var(--primary);"></div>
                                            </div>
                                            <small>${percentage}% of possible points</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
            
            <div style="margin-top: 30px;">
                <h4>📊 Question-by-Question Results</h4>
                ${this.questionResults.map((result, qIndex) => {
                    const correctPercentage = result.answeredPlayers > 0 ? Math.round((result.playerResults.filter(p => p.correct).length / result.answeredPlayers) * 100) : 0;
                    return `
                        <details style="margin: 10px 0; background: #2a2a2a; padding: 15px; border-radius: 8px;">
                            <summary style="font-weight: bold; cursor: pointer;">
                                Question ${qIndex + 1}: ${result.questionText}
                                <span style="float: right; color: var(--${correctPercentage >= 70 ? 'success' : correctPercentage >= 40 ? 'warning' : 'danger'});">
                                    ${correctPercentage}% correct
                                </span>
                            </summary>
                            <div style="margin-top: 10px;">
                                <p><strong>Correct Answer:</strong> ${String.fromCharCode(65 + result.correctAnswer)}. ${result.correctAnswerText}</p>
                                <p><strong>Players Correct:</strong> ${result.playerResults.filter(p => p.correct).length} / ${result.answeredPlayers}</p>
                                <div class="leaderboard" style="margin-top: 10px;">
                                    ${result.playerResults.slice(0, 3).map((player, pIndex) => `
                                        <div class="leaderboard-item ${pIndex < 3 ? 'top-three' : ''}" style="padding: 10px;">
                                            <div>${pIndex + 1}. ${player.playerName}</div>
                                            <div>+${player.points} pts ${player.timeBonus > 0 ? `(+${player.timeBonus} time)` : ''}</div>
                                            <div><small>Time: ${this.formatTime(player.responseTime)}</small></div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </details>
                    `;
                }).join('')}
            </div>
        `;
    }

    async loadExistingGame() {
        try {
            const games = await window.sharedStorage.readData('games');
            if (games) {
                const gamePins = Object.keys(games);
                if (gamePins.length > 0) {
                    const latestGamePin = gamePins[0];
                    this.currentGame = games[latestGamePin];
                    this.questions = this.currentGame.questions || [];
                    this.players = this.currentGame.players || {};
                    
                    document.getElementById('current-game-pin').textContent = latestGamePin;
                    document.getElementById('share-pin-input').value = latestGamePin;
                    document.getElementById('game-info').innerHTML = `
                        <p><strong>Game:</strong> ${this.currentGame.name}</p>
                        <p><strong>Status:</strong> <span class="status-${this.currentGame.state}">${this.currentGame.state}</span></p>
                    `;
                    
                    this.updateQuestionsDisplay();
                    this.updatePlayersDisplay();
                    this.updateLeaderboard();
                    this.updatePlayersTabLeaderboard();
                    
                    console.log('✅ Loaded existing game:', latestGamePin);
                }
            }
        } catch (error) {
            console.error('❌ Error loading existing game:', error);
        }
    }

    updateAnswerStats(answers) {
        const question = this.questions[this.currentQuestionIndex];
        if (!question) return;

        const answerCounts = {0: 0, 1: 0, 2: 0, 3: 0};
        Object.values(answers).forEach(answer => {
            if (answer.answer >= 0 && answer.answer <= 3) {
                answerCounts[answer.answer]++;
            }
        });

        console.log('📊 Answer stats:', answerCounts);
    }
}

let admin;

function initAdmin() {
    admin = new GameAdmin();
    console.log('✅ Admin system initialized');
    
    window.createNewGame = () => admin.createNewGame();
    window.addQuestion = () => admin.addQuestion();
    window.startGame = () => admin.startGame();
    window.nextQuestion = () => admin.nextQuestion();
    window.endGame = () => admin.endGame();
    window.switchTab = switchTab;
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('📄 DOM loaded, starting admin in 3 seconds...');
    setTimeout(initAdmin, 3000);
});