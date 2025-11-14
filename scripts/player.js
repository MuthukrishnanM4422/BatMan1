// player.js - UPDATED WITH QUESTION-ONLY TTS + 5-SECOND WARNINGS
class GamePlayer {
    constructor() {
        this.playerId = null;
        this.playerName = null;
        this.gamePin = null;
        this.currentGame = null;
        this.score = 0;
        this.currentQuestion = null;
        this.selectedAnswer = null;
        this.gameState = 'joining';
        this.currentTimer = null;
        this.answerSubmitted = false;
        this.timeLeft = 0;
        this.playerPerformance = { correct: 0, total: 0 };
        this.questionHistory = [];
        this.gameEnded = false;
        this.questionStartTime = null;
        this.elapsedTime = 0;
        
        this.init();
    }

    async init() {
        console.log('🎯 Initializing Player...');
        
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
            return;
        }
        
        try {
            await window.sharedStorage.waitForInitialization();
            console.log('✅ Firebase ready, setting up player...');
        } catch (error) {
            console.error('❌ Error waiting for Firebase:', error);
        }
        
        this.setupEventListeners();
        this.checkUrlParams();
        console.log('✅ Player system fully initialized');
    }

    setupEventListeners() {
        // Enter key to join game
        document.getElementById('player-name')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinGame();
        });
        document.getElementById('game-pin')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.joinGame();
        });
    }

    checkUrlParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const pin = urlParams.get('pin');
        const name = urlParams.get('name');
        
        if (pin) {
            document.getElementById('game-pin').value = pin;
        }
        if (name) {
            document.getElementById('player-name').value = name;
        }
        
        if (pin && name) {
            setTimeout(() => this.joinGame(), 1000);
        }
    }

    async joinGame() {
        this.gamePin = document.getElementById('game-pin').value.trim();
        this.playerName = document.getElementById('player-name').value.trim();

        if (!this.gamePin || this.gamePin.length !== 6) {
            alert('Please enter a valid 6-digit game PIN');
            return;
        }

        if (!this.playerName) {
            alert('Please enter your name');
            return;
        }

        this.playerId = window.sharedStorage.generatePlayerId();

        try {
            // Check if game exists
            this.currentGame = await window.sharedStorage.readData(`games/${this.gamePin}`);
            
            if (!this.currentGame) {
                alert('Game not found. Please check the PIN.');
                return;
            }

            if (this.currentGame.state === 'finished') {
                alert('This game has already ended.');
                return;
            }

            // Check if player name already exists
            const existingPlayers = Object.values(this.currentGame.players || {});
            const nameExists = existingPlayers.some(player => 
                player.name.toLowerCase() === this.playerName.toLowerCase()
            );
            
            if (nameExists) {
                alert('This name is already taken in this game. Please choose a different name.');
                return;
            }

            // Register player
            const playerData = {
                id: this.playerId,
                name: this.playerName,
                joined: Date.now(),
                score: 0,
                status: 'waiting',
                lastActive: Date.now()
            };

            await window.sharedStorage.updateData(`games/${this.gamePin}/players/${this.playerId}`, playerData);

            // Switch to waiting screen
            this.showScreen('waiting-screen');
            document.getElementById('player-display-name').textContent = this.playerName;
            document.getElementById('display-game-pin').textContent = this.gamePin;

            // Start listening for game updates
            this.startGameListening();

            console.log(`🎯 Player ${this.playerName} joined game ${this.gamePin}`);

        } catch (error) {
            console.error('❌ Failed to join game:', error);
            alert('Failed to join game. Please check your connection and try again.');
        }
    }

    startGameListening() {
        console.log('👂 Starting game state monitoring...');
        
        // Listen for game state changes (main game data)
        window.sharedStorage.listenToData(`games/${this.gamePin}`, (game) => {
            console.log('🔄 FULL GAME UPDATE RECEIVED:', game);
            
            if (!game) {
                console.log('❌ Game not found, might have been deleted');
                this.showScreen('join-screen');
                alert('Game not found. It might have been deleted by the host.');
                return;
            }
            
            this.currentGame = game;
            
            // Handle game state changes properly
            console.log('🎮 Updating game state to:', game.state);
            this.handleGameStateChange(game.state);
            this.updatePlayersList(game.players);
            this.updateAllLeaderboards();
            
            // Store question results for history
            if (game.finalResults && game.finalResults.questionResults) {
                this.questionHistory = game.finalResults.questionResults;
            }
            
            // Check for current question in main game data
            if (game.state === 'playing' && game.currentQuestion) {
                console.log('📥 Current question found in main game data');
                this.showQuestion(game.currentQuestion);
            } else if (game.state === 'playing' && !game.currentQuestion) {
                // Game is playing but no current question - wait for next question
                this.clearQuestionDisplay();
            }
        });

        // Also listen specifically for current question changes
        window.sharedStorage.listenToData(`games/${this.gamePin}/currentQuestion`, (questionData) => {
            console.log('❓ DIRECT CURRENT QUESTION UPDATE:', questionData);
            
            if (questionData && this.gameState === 'playing') {
                console.log('🎯 New question via direct listener');
                this.showQuestion(questionData);
            } else if (!questionData && this.gameState === 'playing') {
                console.log('📭 Current question cleared via direct listener');
                this.clearQuestionDisplay();
            }
        });

        // Listen for stop signal from admin
        window.sharedStorage.listenToData(`games/${this.gamePin}/stopSignal`, (signal) => {
            try {
                console.log('🛑 Player: stopSignal received', signal);
                if (signal && signal.stopped) {
                    // Clear any running timers and prevent further submissions
                    if (this.currentTimer) { 
                        clearInterval(this.currentTimer); 
                        this.currentTimer = null; 
                    }
                    this.answerSubmitted = true;
                    this.selectedAnswer = null;
                    this.gameEnded = true;
                    this.clearQuestionDisplay();
                    
                    // Show final results if available
                    if (this.currentGame && this.currentGame.finalResults) {
                        this.showScreen('results-screen');
                        this.showFinalResults();
                    } else {
                        this.showScreen('waiting-screen');
                    }
                    console.log('🛑 Game stopped by admin');
                }
            } catch (err) { 
                console.error('Error handling stopSignal', err); 
            }
        });

        // Listen for answer progress
        window.sharedStorage.listenToData(`games/${this.gamePin}/currentQuestion/answers`, (answers) => {
            if (answers && this.gameState === 'playing') {
                this.updateAnswerProgress(answers);
            }
        });
    }

    // Better game state handling
    handleGameStateChange(state) {
        console.log('🎮 Game state changing to:', state);
        
        // Prevent multiple state changes if already in the same state
        if (this.gameState === state && state !== 'finished') {
            return;
        }
        
        this.gameState = state;
        
        switch (state) {
            case 'waiting':
                this.showScreen('waiting-screen');
                this.gameEnded = false;
                break;
            case 'playing':
                this.showScreen('game-screen');
                // Don't reset answer state here - only when new question arrives
                if (this.currentTimer) clearInterval(this.currentTimer);
                
                // Immediately check for current question
                if (this.currentGame?.currentQuestion) {
                    console.log('🚨 Immediate question check from current game');
                    this.showQuestion(this.currentGame.currentQuestion);
                }
                break;
            case 'finished':
                if (!this.gameEnded) { 
                    if (this.currentTimer) { 
                        clearInterval(this.currentTimer); 
                        this.currentTimer = null; 
                    }
                    this.gameEnded = true;
                    this.showScreen('results-screen');
                    this.showFinalResults();
                    console.log('🏁 Game finished properly');
                }
                break;
            default:
                console.log('❓ Unknown game state:', state);
        }
    }

    updatePlayersList(players) {
        const container = document.getElementById('lobby-players');
        if (!container) return;
        
        const playerList = Object.values(players || {});
        
        if (playerList.length === 0) {
            container.innerHTML = '<p class="no-data">No players yet</p>';
            return;
        }

        container.innerHTML = `
            <div class="player-count">👥 ${playerList.length} Player${playerList.length !== 1 ? 's' : ''} Joined</div>
            ${playerList.map(player => `
                <div class="player-card ${player.id === this.playerId ? 'you' : ''}">
                    <div class="player-name">${player.name} ${player.id === this.playerId ? '(You)' : ''}</div>
                    <div class="player-score">Score: ${player.score || 0}</div>
                    ${player.lastAnswer ? `
                        <div class="last-answer">
                            <small>Last: ${player.lastAnswer.correct ? '✅' : '❌'} (${player.lastAnswer.points} pts in ${this.formatTime(player.lastAnswer.responseTime)})</small>
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        `;
    }

    // Format time in seconds with 2 decimal places (SAME AS ADMIN)
    formatTime(milliseconds) {
        return (milliseconds / 1000).toFixed(2) + 's';
    }

    showQuestion(questionData) {
        console.log('🎯 SHOW QUESTION CALLED WITH:', questionData);
        
        if (!questionData) {
            console.log('❌ No question data provided');
            this.clearQuestionDisplay();
            return;
        }
        
        // Extract question from different possible structures
        const question = questionData.question || questionData;
        
        if (!question || !question.text) {
            console.log('❌ Invalid question structure:', question);
            this.clearQuestionDisplay();
            return;
        }
        
        // Store question start time for response time calculation
        this.questionStartTime = questionData.startTime || Date.now();
        this.elapsedTime = 0;
        
        // Better same question detection using question text and options
        const isSameQuestion = this.currentQuestion && 
                              this.currentQuestion.text === question.text &&
                              JSON.stringify(this.currentQuestion.options) === JSON.stringify(question.options);
        
        console.log('🔄 Same question check:', {
            currentText: this.currentQuestion?.text,
            newText: question.text,
            currentOptions: this.currentQuestion?.options,
            newOptions: question.options,
            isSameQuestion: isSameQuestion,
            answerSubmitted: this.answerSubmitted
        });
        
        if (isSameQuestion && this.answerSubmitted) {
            console.log('🔄 Same question, answer already submitted - skipping display');
            // But still update the UI to show the selected answer
            this.updateQuestionDisplay(question, questionData);
            return;
        }
        
        console.log('🎯 Displaying NEW question:', question.text);
        
        this.currentQuestion = question;
        
        // Only reset answer state for TRULY NEW questions
        if (!isSameQuestion) {
            this.selectedAnswer = null;
            this.answerSubmitted = false;
        }
        
        this.updateQuestionDisplay(question, questionData);
        
        // NEW: Speak question to player if TTS is enabled (QUESTION ONLY)
        this.speakQuestionToPlayer(question, questionData);
    }

    // UPDATED: TTS function for speaking questions to player (QUESTION ONLY + 5-SECOND WARNING)
    speakQuestionToPlayer(question, questionData) {
        if (typeof window.playerTtsEnabled === 'function' && window.playerTtsEnabled()) {
            // Stop any current speech
            if (typeof window.stopSpeakingPlayer === 'function') {
                window.stopSpeakingPlayer();
            }
            
            // Speak the question after a short delay
            setTimeout(() => {
                const questionNumber = (questionData.index + 1) || 1;
                const questionText = `Question ${questionNumber}: ${question.text}`;
                
                if (typeof window.speakTextPlayer === 'function') {
                    window.speakTextPlayer(questionText);
                }
            }, 1000);
        }
    }

    // Separate method to update display without resetting state
    updateQuestionDisplay(question, questionData) {
        const questionNumber = (questionData.index + 1) || 1;
        document.getElementById('q-number').textContent = questionNumber;
        document.getElementById('game-question-text').textContent = question.text;
        
        const optionsContainer = document.getElementById('game-options');
        const options = question.options || [];
        
        if (options.length === 0) {
            console.log('❌ No options available for question');
            optionsContainer.innerHTML = '<p class="no-data">No options available</p>';
            return;
        }
        
        console.log('🎯 Creating options:', options);
        
        // Create options
        optionsContainer.innerHTML = options.map((option, index) => `
            <div class="option" onclick="player.handleOptionClick(${index})" data-option="${index}">
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${option}</span>
            </div>
        `).join('');
        
        const timeLimit = questionData.timeLimit || question.timeLimit || 20;
        this.startQuestionTimer(timeLimit);
        
        // Clear previous feedback
        document.getElementById('answer-feedback').classList.add('hidden');
        
        // Only enable options if answer not submitted
        document.querySelectorAll('.option').forEach(option => {
            option.style.pointerEvents = this.answerSubmitted ? 'none' : 'auto';
            option.classList.remove('selected', 'correct', 'incorrect');
        });
        
        // Restore selected answer if it exists
        if (this.selectedAnswer !== null && this.selectedAnswer !== undefined) {
            const selectedOption = document.querySelector(`.option[data-option="${this.selectedAnswer}"]`);
            if (selectedOption) {
                selectedOption.classList.add('selected');
                console.log(`✅ Restored selected option: ${this.selectedAnswer}`);
            }
        }
        
        // Reset answer progress for new question
        this.updateAnswerProgress({});
        
        console.log('✅ QUESTION DISPLAYED SUCCESSFULLY');
    }

    // Separate method for handling option clicks
    handleOptionClick(answerIndex) {
        console.log(`🖱️ Option clicked: ${answerIndex} (${String.fromCharCode(65 + answerIndex)})`);
        this.selectAnswer(answerIndex);
    }

    clearQuestionDisplay() {
        console.log('🧹 Clearing question display');
        document.getElementById('game-question-text').textContent = 'Waiting for next question...';
        document.getElementById('game-options').innerHTML = '';
        document.getElementById('answer-feedback').classList.add('hidden');
        document.getElementById('game-timer').textContent = '00.00s';
        if (this.currentTimer) { 
            clearInterval(this.currentTimer); 
            this.currentTimer = null; 
        }
        // NEW: Stop TTS when clearing question display
        if (typeof window.stopSpeakingPlayer === 'function') {
            window.stopSpeakingPlayer();
        }
        // Don't reset answerSubmitted and selectedAnswer here
        // They should only be reset when a NEW question arrives
    }

    // UPDATED: Timer with 5-second TTS warning
    startQuestionTimer(timeLimit) {
        let timeLeft = timeLimit;
        this.elapsedTime = 0;
        document.getElementById('game-timer').textContent = this.formatTime(this.elapsedTime);
        
        if (this.currentTimer) clearInterval(this.currentTimer);
        
        this.currentTimer = setInterval(() => {
            timeLeft--;
            this.elapsedTime += 1000;
            
            // Update timer display with elapsed time (SAME AS ADMIN)
            document.getElementById('game-timer').textContent = this.formatTime(this.elapsedTime);
            
            // NEW: Speak 5-second warning if TTS is enabled
            if (typeof window.playerTtsEnabled === 'function' && window.playerTtsEnabled()) {
                if (timeLeft === 5) {
                    window.speakTextPlayer("5 seconds remaining");
                }
            }
            
            if (timeLeft <= 0) {
                clearInterval(this.currentTimer);
                if (!this.answerSubmitted) {
                    console.log('⏰ Time up! Auto-submitting...');
                    this.submitAnswer();
                }
            }
        }, 1000);
    }

    selectAnswer(answerIndex) {
        if (this.answerSubmitted) {
            console.log('⚠️ Answer already submitted, ignoring click');
            return;
        }
        
        console.log(`🎯 Player selected answer: ${answerIndex} (${String.fromCharCode(65 + answerIndex)})`);
        
        this.selectedAnswer = answerIndex;
        
        // Remove selected class from all options
        document.querySelectorAll('.option').forEach(option => {
            option.classList.remove('selected');
        });
        
        // Add selected class to clicked option
        const selectedOption = document.querySelector(`.option[data-option="${answerIndex}"]`);
        if (selectedOption) {
            selectedOption.classList.add('selected');
            console.log(`✅ Option ${answerIndex} marked as selected`);
        } else {
            console.error(`❌ Could not find option with data-option="${answerIndex}"`);
        }
        
        // Auto-submit after selection
        setTimeout(() => this.submitAnswer(), 500);
    }

    // Better answer submission with state protection
    async submitAnswer() {
        if (this.answerSubmitted) {
            console.log('⚠️ Answer already submitted, ignoring');
            return;
        }

        if (this.selectedAnswer === null || this.selectedAnswer === undefined) {
            console.log('⚠️ No answer selected, cannot submit');
            return;
        }

        // Store the answer locally BEFORE any async operations
        const submittedAnswer = this.selectedAnswer;
        const timeLeft = parseInt(document.getElementById('game-timer').textContent);
        const responseTime = Date.now() - this.questionStartTime;
        
        console.log(`📤 Submitting answer: ${submittedAnswer} (${String.fromCharCode(65 + submittedAnswer)}) with ${timeLeft}s left, response time: ${responseTime}ms`);
        
        // Immediately mark as submitted to prevent double submission
        this.answerSubmitted = true;
        
        if (this.currentTimer) clearInterval(this.currentTimer);

        const answerData = {
            playerId: this.playerId,
            playerName: this.playerName,
            answer: Number(submittedAnswer),
            timeLeft: timeLeft,
            submitted: Date.now(),
            responseTime: responseTime
        };

        try {
            // Disable all options immediately
            document.querySelectorAll('.option').forEach(option => {
                option.style.pointerEvents = 'none';
            });
            
            await window.sharedStorage.updateData(`games/${this.gamePin}/currentQuestion/answers/${this.playerId}`, answerData);
            console.log('✅ Answer submitted to Firebase');
            
            // Show feedback using the stored answer
            this.showAnswerFeedback(submittedAnswer);
            
        } catch (error) {
            console.error('❌ Failed to submit answer:', error);
            // Re-enable answer if submission failed
            this.answerSubmitted = false;
            document.querySelectorAll('.option').forEach(option => {
                option.style.pointerEvents = 'auto';
            });
        }
    }

    // Better answer feedback that accepts the answer as parameter
    showAnswerFeedback(submittedAnswer = null) {
        const feedbackContainer = document.getElementById('answer-feedback');
        
        // Use parameter or stored value, never rely on current state
        const playerAnswer = submittedAnswer !== null ? submittedAnswer : this.selectedAnswer;
        const correctAnswer = this.currentQuestion?.correctAnswer;
        
        console.log('🎯 FEEDBACK DEBUG:', {
            submittedAnswerParam: submittedAnswer,
            selectedAnswerState: this.selectedAnswer,
            playerAnswerUsed: playerAnswer,
            correctAnswer: correctAnswer,
            currentQuestion: this.currentQuestion
        });
        
        if (playerAnswer === null || playerAnswer === undefined) {
            console.error('❌ Cannot show feedback: no answer available');
            feedbackContainer.innerHTML = `
                <div class="feedback-incorrect">
                    <h3>❌ Submission Error</h3>
                    <p>Your answer was submitted but there was an error displaying feedback.</p>
                </div>
            `;
            feedbackContainer.classList.remove('hidden');
            return;
        }
        
        const isCorrect = playerAnswer === correctAnswer;
        const responseTime = Date.now() - this.questionStartTime;
        
        console.log('🎯 ANSWER VALIDATION:');
        console.log('  - Player answer:', playerAnswer, `(${String.fromCharCode(65 + playerAnswer)})`);
        console.log('  - Correct answer:', correctAnswer, `(${String.fromCharCode(65 + correctAnswer)})`);
        console.log('  - Is correct:', isCorrect);
        console.log('  - Response time:', responseTime, 'ms');
        
        feedbackContainer.innerHTML = `
            <div class="${isCorrect ? 'feedback-correct' : 'feedback-incorrect'}">
                <h3>${isCorrect ? '✅ Correct!' : '❌ Incorrect'}</h3>
                <p>${isCorrect ? 
                    `Great job! You answered in ${this.formatTime(responseTime)}` : 
                    `Correct answer was: ${String.fromCharCode(65 + correctAnswer)}. ${this.currentQuestion.options[correctAnswer]}`
                }</p>
                <p><small>Waiting for other players to answer...</small></p>
            </div>
        `;
        
        feedbackContainer.classList.remove('hidden');
        
        // Show correct/incorrect colors
        document.querySelectorAll('.option').forEach(option => {
            const optionNum = parseInt(option.getAttribute('data-option'));
            option.classList.remove('correct', 'incorrect');
            
            if (optionNum === correctAnswer) {
                option.classList.add('correct');
                console.log(`✅ Marking option ${optionNum} as correct`);
            } else if (optionNum === playerAnswer && !isCorrect) {
                option.classList.add('incorrect');
                console.log(`❌ Marking option ${optionNum} as incorrect`);
            }
        });

        // REMOVED: TTS feedback for answers (as requested)
    }

    // Update answer progress
    updateAnswerProgress(answers) {
        const progressContainer = document.getElementById('answer-progress');
        if (!progressContainer) return;
        
        const totalPlayers = Object.keys(this.currentGame?.players || {}).length;
        const answeredPlayers = Object.keys(answers).length;
        const percentage = totalPlayers > 0 ? Math.round((answeredPlayers / totalPlayers) * 100) : 0;
        
        progressContainer.innerHTML = `
            <div style="margin: 15px 0; padding: 10px; background: #2a2a2a; border-radius: 8px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 0.9em;">
                    <span>📊 Players Answered:</span>
                    <span><strong>${answeredPlayers}/${totalPlayers}</strong> (${percentage}%)</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%; background: var(--primary);"></div>
                </div>
                ${this.answerSubmitted ? '<div style="color: var(--success); margin-top: 5px; font-size: 0.8em;">✅ You have answered!</div>' : ''}
                ${percentage === 100 ? '<div style="color: var(--success); margin-top: 5px; font-weight: bold;">🎯 All players answered! Moving to next question...</div>' : ''}
            </div>
        `;
    }

    // Update all leaderboards
    updateAllLeaderboards() {
        this.updateWaitingLeaderboard();
        this.updateGameLeaderboard();
        this.updateFinalLeaderboard();
    }

    updateWaitingLeaderboard() {
        const leaderboardContainer = document.getElementById('waiting-leaderboard');
        if (!leaderboardContainer) return;
        
        const players = Object.values(this.currentGame?.players || {});
        const sortedPlayers = players.sort((a, b) => (b.score || 0) - (a.score || 0));
        
        if (sortedPlayers.length === 0) {
            leaderboardContainer.innerHTML = '<p class="no-data">No players yet</p>';
            return;
        }

        leaderboardContainer.innerHTML = sortedPlayers.map((player, index) => {
            let medal = '';
            if (index === 0) medal = '🥇';
            else if (index === 1) medal = '🥈';
            else if (index === 2) medal = '🥉';
            
            return `
                <div class="leaderboard-item ${player.id === this.playerId ? 'you' : ''}">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span class="position">${medal} ${index + 1}</span>
                        <span>${player.name} ${player.id === this.playerId ? '(You)' : ''}</span>
                    </div>
                    <div style="font-weight: bold;">${player.score || 0}</div>
                </div>
            `;
        }).join('');
    }

    updateGameLeaderboard() {
        const leaderboardContainer = document.getElementById('game-leaderboard');
        if (!leaderboardContainer) return;
        
        const players = Object.values(this.currentGame?.players || {});
        const sortedPlayers = players.sort((a, b) => (b.score || 0) - (a.score || 0));
        
        if (sortedPlayers.length === 0) {
            leaderboardContainer.innerHTML = '<p class="no-data">No players yet</p>';
            return;
        }

        leaderboardContainer.innerHTML = sortedPlayers.map((player, index) => {
            let medal = '';
            if (index === 0) medal = '🥇';
            else if (index === 1) medal = '🥈';
            else if (index === 2) medal = '🥉';
            
            const lastAnswerTime = player.lastAnswer ? `<br><small>Last: ${this.formatTime(player.lastAnswer.responseTime)}</small>` : '';
            
            return `
                <div class="leaderboard-item ${player.id === this.playerId ? 'you' : ''}">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span class="position">${medal} ${index + 1}</span>
                        <span>${player.name} ${player.id === this.playerId ? '(You)' : ''}${lastAnswerTime}</span>
                    </div>
                    <div style="font-weight: bold;">${player.score || 0}</div>
                </div>
            `;
        }).join('');
    }

    updateFinalLeaderboard() {
        const leaderboardContainer = document.getElementById('final-leaderboard');
        if (!leaderboardContainer) return;
        
        const players = Object.values(this.currentGame?.players || {});
        const sortedPlayers = players.sort((a, b) => (b.score || 0) - (a.score || 0));
        
        if (sortedPlayers.length === 0) {
            leaderboardContainer.innerHTML = '<p class="no-data">No players yet</p>';
            return;
        }

        leaderboardContainer.innerHTML = sortedPlayers.map((player, index) => {
            let medal = '';
            if (index === 0) medal = '🥇';
            else if (index === 1) medal = '🥈';
            else if (index === 2) medal = '🥉';
            
            const performance = this.calculatePlayerPerformance(player.id);
            const accuracy = performance.total > 0 ? Math.round((performance.correct / performance.total) * 100) : 0;
            
            return `
                <div class="leaderboard-item ${player.id === this.playerId ? 'you' : ''} ${index < 3 ? 'top-three' : ''}">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <span class="position" style="font-size: 1.3em;">${medal} ${index + 1}</span>
                        <div style="flex: 1;">
                            <div style="font-weight: bold; font-size: 1.1em;">
                                ${player.name} ${player.id === this.playerId ? '(You)' : ''}
                            </div>
                            <div style="color: var(--text-secondary); font-size: 0.9em;">
                                ${player.score || 0} points • ${performance.correct}/${performance.total} correct (${accuracy}%)
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Calculate player performance from game data
    calculatePlayerPerformance(playerId) {
        if (!this.currentGame?.finalResults?.questionResults) {
            return { correct: 0, total: 0 };
        }
        
        let correct = 0;
        let total = 0;
        
        this.currentGame.finalResults.questionResults.forEach(questionResult => {
            const playerResult = questionResult.playerResults.find(p => p.playerId === playerId);
            if (playerResult) {
                total++;
                if (playerResult.correct) correct++;
            }
        });
        
        return { correct, total };
    }

    showFinalResults() {
        const players = Object.values(this.currentGame?.players || {});
        const sortedPlayers = players.sort((a, b) => (b.score || 0) - (a.score || 0));
        
        const currentPlayer = players.find(p => p.id === this.playerId);
        if (currentPlayer) {
            document.getElementById('final-score').textContent = currentPlayer.score || 0;
            this.score = currentPlayer.score || 0;
        }
        
        // Update final leaderboard
        this.updateFinalLeaderboard();
        
        // Show question history
        this.showQuestionHistory();
        
        if (currentPlayer) {
            const position = sortedPlayers.findIndex(p => p.id === this.playerId) + 1;
            this.showAchievementMessage(position, sortedPlayers.length);
        }
    }

    showQuestionHistory() {
        const historyContainer = document.getElementById('question-history');
        if (!historyContainer || !this.questionHistory.length) return;
        
        historyContainer.innerHTML = this.questionHistory.map((result, qIndex) => {
            const playerResult = result.playerResults.find(p => p.playerId === this.playerId);
            const isCorrect = playerResult?.correct || false;
            const points = playerResult?.points || 0;
            const answerGiven = playerResult ? String.fromCharCode(65 + playerResult.answer) : 'None';
            const correctAnswer = String.fromCharCode(65 + result.correctAnswer);
            const responseTime = playerResult?.responseTime ? `${this.formatTime(playerResult.responseTime)}` : 'N/A';
            
            return `
                <div class="question-history-item ${isCorrect ? 'correct' : 'incorrect'}">
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; background: #2a2a2a; border-radius: 8px; margin: 10px 0;">
                        <div style="flex: 1;">
                            <strong>Q${qIndex + 1}:</strong> ${result.questionText}
                            <div style="font-size: 0.9em; color: var(--text-secondary); margin-top: 5px;">
                                Your answer: ${answerGiven} • 
                                Correct: ${correctAnswer} • 
                                ${isCorrect ? '✅' : '❌'} • +${points} points • Time: ${responseTime}
                            </div>
                        </div>
                        <div style="text-align: right; min-width: 100px;">
                            <div style="color: ${isCorrect ? 'var(--success)' : 'var(--danger)'}; font-weight: bold;">
                                ${isCorrect ? 'Correct' : 'Incorrect'}
                            </div>
                            <div style="font-size: 0.9em; color: var(--text-secondary);">
                                +${points} pts
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    showAchievementMessage(position, totalPlayers) {
        let message = '';
        let subMessage = '';
        
        if (position === 1) {
            message = '🏆 CHAMPION!';
            subMessage = 'YOU WON THE GAME!';
        } else if (position === 2) {
            message = '🥈 SILVER MEDAL!';
            subMessage = 'AMAZING PERFORMANCE!';
        } else if (position === 3) {
            message = '🥉 BRONZE MEDAL!';
            subMessage = 'EXCELLENT WORK!';
        } else if (position <= Math.ceil(totalPlayers / 4)) {
            message = '🎯 TOP QUARTER!';
            subMessage = 'GREAT JOB!';
        } else if (position <= Math.ceil(totalPlayers / 2)) {
            message = '⭐ TOP HALF!';
            subMessage = 'WELL PLAYED!';
        } else {
            message = '👍 GOOD EFFORT!';
            subMessage = 'BETTER LUCK NEXT TIME!';
        }
        
        const resultsContainer = document.getElementById('results-screen');
        const achievementElement = document.createElement('div');
        achievementElement.className = 'achievement-message';
        achievementElement.innerHTML = `
            <div style="text-align: center; padding: 25px; background: linear-gradient(135deg, var(--primary), #6c5ce7); border-radius: 15px; margin: 20px 0;">
                <div style="font-size: 2em; font-weight: bold; margin-bottom: 10px;">${message}</div>
                <div style="font-size: 1.3em; margin-bottom: 15px;">${subMessage}</div>
                <div style="font-size: 1.1em;">
                    Final Position: <strong>#${position}</strong> out of <strong>${totalPlayers}</strong> players
                </div>
                <div style="font-size: 1em; margin-top: 10px;">
                    Score: <strong>${this.score}</strong> points • 
                    Accuracy: <strong>${this.playerPerformance.total > 0 ? Math.round((this.playerPerformance.correct / this.playerPerformance.total) * 100) : 0}%</strong>
                </div>
            </div>
        `;
        
        const finalScoreElement = resultsContainer.querySelector('.player-final-score');
        if (finalScoreElement) {
            const existingAchievement = finalScoreElement.querySelector('.achievement-message');
            if (existingAchievement) existingAchievement.remove();
            finalScoreElement.appendChild(achievementElement);
        }
    }

    showScreen(screenId) {
        console.log('🖥️ Switching to screen:', screenId);
        
        // Hide all screens
        const screens = [
            'join-screen',
            'waiting-screen', 
            'game-screen',
            'results-screen'
        ];
        
        screens.forEach(screen => {
            const element = document.getElementById(screen);
            if (element) {
                element.classList.add('hidden');
            }
        });
        
        // Show target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.remove('hidden');
        }
        
        // NEW: Stop TTS when switching screens (except for game screen where we want questions)
        if (screenId !== 'game-screen' && typeof window.stopSpeakingPlayer === 'function') {
            window.stopSpeakingPlayer();
        }
    }

    async leaveGame() {
        // NEW: Stop TTS when leaving game
        if (typeof window.stopSpeakingPlayer === 'function') {
            window.stopSpeakingPlayer();
        }
        
        if (this.playerId && this.gamePin) {
            try {
                await window.sharedStorage.deleteData(`games/${this.gamePin}/players/${this.playerId}`);
            } catch (error) {
                console.error('Error leaving game:', error);
            }
        }
        
        this.reset();
        this.showScreen('join-screen');
    }

    playAgain() {
        // NEW: Stop TTS when playing again
        if (typeof window.stopSpeakingPlayer === 'function') {
            window.stopSpeakingPlayer();
        }
        
        this.reset();
        this.showScreen('join-screen');
        if (this.gamePin) {
            document.getElementById('game-pin').value = this.gamePin;
        }
    }

    reset() {
        this.playerId = null;
        this.playerName = null;
        this.gamePin = null;
        this.currentGame = null;
        this.score = 0;
        this.currentQuestion = null;
        this.selectedAnswer = null;
        this.gameState = 'joining';
        this.answerSubmitted = false;
        this.playerPerformance = { correct: 0, total: 0 };
        this.questionHistory = [];
        this.gameEnded = false;
        this.questionStartTime = null;
        this.elapsedTime = 0;
        
        if (this.currentTimer) {
            clearInterval(this.currentTimer);
            this.currentTimer = null;
        }
    }
}

let player;

function initPlayer() {
    player = new GamePlayer();
    window.joinGame = () => player.joinGame();
    window.leaveGame = () => player.leaveGame();
    window.playAgain = () => player.playAgain();
    window.player = player; // Make player globally available
}

// NEW: SIMPLIFIED TTS Functions for Player - QUESTION ONLY + 5-SECOND WARNING
let playerTtsEnabled = false;

function toggleTTS() {
    playerTtsEnabled = !playerTtsEnabled;
    const ttsButton = document.getElementById('tts-toggle');
    
    if (playerTtsEnabled) {
        ttsButton.innerHTML = '🔊 TTS: On';
        ttsButton.style.background = 'var(--success)';
        speakTextPlayer('Text to speech enabled. Questions will be read aloud with 5-second warnings.');
    } else {
        ttsButton.innerHTML = '🔇 TTS: Off';
        ttsButton.style.background = 'var(--danger)';
        stopSpeakingPlayer();
        speakTextPlayer('Text to speech disabled.');
    }
}

function speakTextPlayer(text) {
    if (!playerTtsEnabled) return;
    
    if ('speechSynthesis' in window) {
        // Stop any current speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9; // Slightly slower for better comprehension
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // Get available voices and prefer English voices
        const voices = window.speechSynthesis.getVoices();
        const englishVoice = voices.find(voice => voice.lang.includes('en'));
        if (englishVoice) {
            utterance.voice = englishVoice;
        }
        
        window.speechSynthesis.speak(utterance);
    }
}

function stopSpeakingPlayer() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
}

// Make TTS functions globally available
window.toggleTTS = toggleTTS;
window.speakTextPlayer = speakTextPlayer;
window.stopSpeakingPlayer = stopSpeakingPlayer;
window.playerTtsEnabled = () => playerTtsEnabled;

// Initialize voices when available
function initVoices() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = function() {
            console.log('🎙️ Voices loaded:', window.speechSynthesis.getVoices().length);
        };
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log('🔄 Initializing player interface...');
    initVoices();
    setTimeout(initPlayer, 3000);
});