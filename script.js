// JavaScript for Wordle game logic will be added here

// --- DOM Elements ---
let gameGridElement;
let guessInputElement; // This is the text input field, might be less used with on-screen keyboard
let submitGuessButton;
let messageAreaElement;
let newGameButton;
let keyboardContainer;

// --- Game State ---
// Word lists come from words.js, which is loaded first.
const words = ANSWER_WORDS;
const validGuesses = new Set(VALID_GUESS_WORDS);
let targetWord = "";
let attemptsRemaining = 6;
let currentAttempt = 0; // Tracks the current row in the grid
let currentGuessLetters = []; // Stores letters of the current guess
let gameOver = false;

// --- Game Logic ---

function selectRandomWord() {
  targetWord = words[Math.floor(Math.random() * words.length)];
  // console.log("Target word (for debugging):", targetWord); // Debug log removed
}

function createGameGrid() {
  gameGridElement.innerHTML = ''; // Clear previous grid
  for (let i = 0; i < attemptsRemaining; i++) {
    for (let j = 0; j < 5; j++) {
      const cell = document.createElement('div');
      cell.classList.add('grid-cell');
      cell.id = `cell-${i}-${j}`;
      gameGridElement.appendChild(cell);
    }
  }
}

function displayMessage(message, type = "info") {
  messageAreaElement.textContent = message;
  messageAreaElement.className = `message ${type}`; // For potential styling based on type
}

function updateGridDisplay() {
  for (let i = 0; i < 5; i++) { // 5 letters per word
    const cell = document.getElementById(`cell-${currentAttempt}-${i}`);
    if (cell) {
      cell.textContent = currentGuessLetters[i] || ""; // Display letter or empty
      // Clear previous feedback classes before applying new ones (relevant after submission)
      cell.classList.remove('correct-position', 'correct-letter', 'incorrect-letter');
    }
  }
}

function applyFeedbackToGrid(feedbackResults) {
    for (let i = 0; i < currentGuessLetters.length; i++) {
        const cell = document.getElementById(`cell-${currentAttempt}-${i}`);
        if (cell && feedbackResults[i]) {
            cell.classList.add(feedbackResults[i].type);
        }
    }
}

function updateKeyboardFeedback(feedbackResults) {
    feedbackResults.forEach(fb => {
        const keyElement = document.querySelector(`.key[data-key="${fb.letter.toLowerCase()}"]`);
        if (keyElement) {
            // Remember the best colour already known for this key before clearing it
            const wasGreen = keyElement.classList.contains('correct-position');
            const wasYellow = keyElement.classList.contains('correct-letter');

            // Clear existing feedback first, but don't remove 'key' or 'key-special'
            keyElement.classList.remove('correct-position', 'correct-letter', 'incorrect-letter');

            // Apply feedback, prioritizing green, then yellow — never downgrade
            if (fb.type === 'correct-position' || wasGreen) {
                keyElement.classList.add('correct-position');
            } else if (fb.type === 'correct-letter' || wasYellow) {
                keyElement.classList.add('correct-letter');
            } else {
                keyElement.classList.add('incorrect-letter');
            }
        }
    });
}


function handleGuess(guess) {
  if (typeof guess === 'string') {
    currentGuessLetters = guess.toLowerCase().split('');
  }
  if (currentGuessLetters.length !== 5) {
    displayMessage("Guess must be a 5-letter word. Use Backspace to edit.", "error");
    return null; // Indicate error
  }
  if (gameOver) {
    displayMessage("Game is over. Please start a new game.", "info");
    return null;
  }
  if (currentAttempt >= attemptsRemaining) {
    // This case should ideally be prevented by disabling input, but as a safeguard:
    displayMessage("No more attempts left!", "error");
    return null;
  }

  const guessString = currentGuessLetters.join('');
  const feedbackResults = [];
  const targetWordLetters = targetWord.split('');
  const tempGuessLetters = [...currentGuessLetters]; // Use a copy for manipulation

  // First pass: Check for correct letters in correct position (Green)
  for (let i = 0; i < tempGuessLetters.length; i++) {
    if (tempGuessLetters[i] === targetWordLetters[i]) {
      feedbackResults[i] = { letter: tempGuessLetters[i], type: 'correct-position' };
      targetWordLetters[i] = null; // Mark as used for yellow check
      tempGuessLetters[i] = null;  // Mark as processed
    }
  }

  // Second pass: Check for correct letters in wrong position (Yellow)
  for (let i = 0; i < tempGuessLetters.length; i++) {
    if (tempGuessLetters[i] !== null) { // If not already marked green
      const indexInTarget = targetWordLetters.indexOf(tempGuessLetters[i]);
      if (indexInTarget !== -1) {
        feedbackResults[i] = { letter: tempGuessLetters[i], type: 'correct-letter' };
        targetWordLetters[indexInTarget] = null; // Mark as used for yellow check
      } else {
        feedbackResults[i] = { letter: tempGuessLetters[i], type: 'incorrect-letter' };
      }
    }
  }
  // Fill any gaps in feedbackResults (for letters correctly positioned in the first pass)
   for (let i = 0; i < 5; i++) {
    if (!feedbackResults[i] && tempGuessLetters[i] === null) { // Was a correct position match
        feedbackResults[i] = { letter: currentGuessLetters[i], type: 'correct-position'};
    } else if (!feedbackResults[i]) { // Should be caught by other conditions, but as a fallback
        feedbackResults[i] = {letter: currentGuessLetters[i], type: 'incorrect-letter'};
    }
  }


  applyFeedbackToGrid(feedbackResults);
  updateKeyboardFeedback(feedbackResults);

  if (guessString === targetWord) {
    displayMessage(`Congratulations! You guessed the word: ${targetWord.toUpperCase()}`, "success");
    gameOver = true;
  } else {
    currentAttempt++;
    currentGuessLetters = []; // Clear for next attempt
    if (currentAttempt >= attemptsRemaining) {
      displayMessage(`Game over. The word was: ${targetWord.toUpperCase()}`, "error");
      gameOver = true;
    } else {
      displayMessage(`Incorrect guess. ${attemptsRemaining - currentAttempt} attempts remaining.`, "info");
      // updateGridDisplay(); // Clear the next line for new input (already done by startNewGame or next attempt)
    }
  }
  return feedbackResults;
}

function processSubmit() { // Renamed from handleGuess to reflect it's a submission action
  if (gameOver) {
    displayMessage("Game is over. Start a new game to play again.", "info");
    return;
  }
  if (currentGuessLetters.length < 5) {
    displayMessage("Not enough letters. Please enter a 5-letter word.", "error");
    return;
  }
  if (!validGuesses.has(currentGuessLetters.join(''))) {
    displayMessage("Not in word list.", "error");
    return;
  }

  handleGuess(); // Uses currentGuessLetters
  // No need to clear input field as it's not the primary input method anymore
  // If the game is not over, prepare for the next guess by ensuring the grid is ready.
  syncGuessToInputField();
  if (!gameOver) {
      updateGridDisplay(); // Clears the current row for the next input if needed, or shows empty state.
  }
}

function clearKeyboardFeedback() {
  document.querySelectorAll('.key').forEach(key => {
    key.classList.remove('correct-position', 'correct-letter', 'incorrect-letter');
  });
}

function syncGuessToInputField() {
  if (guessInputElement) {
    guessInputElement.value = currentGuessLetters.join('');
  }
}

function handleKeyInput(key) {
  if (gameOver) {
    displayMessage("Game is over. Start a new game to play again.", "info");
    return;
  }

  const normalizedKey = String(key).toLowerCase();

  if (normalizedKey === 'enter') {
    processSubmit();
    return;
  }

  if (normalizedKey === 'backspace' || normalizedKey === 'delete') {
    currentGuessLetters.pop();
    syncGuessToInputField();
    updateGridDisplay();
    return;
  }

  if (!/^[a-z]$/.test(normalizedKey)) {
    return; // Ignore digits, punctuation and other non-letter keys
  }

  if (currentGuessLetters.length >= 5) {
    displayMessage("Max letters reached for this guess.", "error");
    return;
  }

  currentGuessLetters.push(normalizedKey);
  syncGuessToInputField();
  updateGridDisplay();
}

function syncGuessFromInputField() {
  if (!guessInputElement) return;
  const sanitized = guessInputElement.value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 5);
  guessInputElement.value = sanitized;
  currentGuessLetters = sanitized.split('');
  updateGridDisplay();
}

function startNewGame() {
  selectRandomWord();
  attemptsRemaining = 6; // Reset attempts
  currentAttempt = 0;
  currentGuessLetters = [];
  gameOver = false;
  createGameGrid(); // Re-creates the grid (clears old cells and classes)
  clearKeyboardFeedback();
  displayMessage("New game started! Enter your guess.", "info");
  guessInputElement.value = "";
  guessInputElement.focus();
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  // Assign DOM elements
  gameGridElement = document.getElementById('game-grid');
  guessInputElement = document.getElementById('guess-input');
  submitGuessButton = document.getElementById('submit-guess');
  messageAreaElement = document.getElementById('message-area');
  newGameButton = document.getElementById('new-game-button');
  keyboardContainer = document.getElementById('keyboard-container');
  const runTestsButton = document.getElementById('run-tests-button');

  // Event Listeners
  submitGuessButton.addEventListener('click', processSubmit);
  guessInputElement.addEventListener('input', syncGuessFromInputField);
  guessInputElement.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      processSubmit();
    }
  });

  if (keyboardContainer) {
    keyboardContainer.addEventListener('click', (event) => {
      const keyElement = event.target.closest('.key');
      if (keyElement) {
        handleKeyInput(keyElement.dataset.key);
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target === guessInputElement) return; // The text field handles its own input
    if (event.key === 'Backspace' || event.key === 'Enter' || /^[a-zA-Z]$/.test(event.key)) {
      event.preventDefault();
      handleKeyInput(event.key);
    }
  });

  if (newGameButton) {
      newGameButton.addEventListener('click', startNewGame);
  }
  if (runTestsButton) {
      runTestsButton.addEventListener('click', runAllTests);
  }

  // Initialize the first game
  startNewGame();
});


// --- UNIT TESTS ---
let testsPassed = 0;
let testsFailed = 0;

function assertEquals(expected, actual, testName) {
  // For array comparison, convert to string
  const S_expected = JSON.stringify(expected);
  const S_actual = JSON.stringify(actual);

  if (S_expected === S_actual) {
    console.log(`%cPASSED: ${testName}`, "color: green;");
    testsPassed++;
  } else {
    console.error(`FAILED: ${testName}`);
    console.log("  Expected:", expected);
    console.log("  Actual:  ", actual);
    testsFailed++;
  }
}

function resetGameStateForTest() {
    // Ensure DOM elements are available for functions that use them (like displayMessage)
    if (!messageAreaElement) messageAreaElement = document.getElementById('message-area');
    if (!gameGridElement) gameGridElement = document.getElementById('game-grid');
    
    attemptsRemaining = 6;
    currentAttempt = 0;
    currentGuessLetters = [];
    gameOver = false;
    if (gameGridElement) createGameGrid(); // Clear grid
    if (messageAreaElement) messageAreaElement.textContent = ""; // Clear messages
}

// Test Suite
function testHandleGuess_CorrectGuess() {
  resetGameStateForTest();
  targetWord = "apple";
  const guess = "apple";
  const feedback = handleGuess(guess);
  const expectedFeedback = [
    { letter: 'a', type: 'correct-position' },
    { letter: 'p', type: 'correct-position' },
    { letter: 'p', type: 'correct-position' },
    { letter: 'l', type: 'correct-position' },
    { letter: 'e', type: 'correct-position' },
  ];
  assertEquals(expectedFeedback, feedback, "testHandleGuess_CorrectGuess - Feedback");
  assertEquals(true, gameOver, "testHandleGuess_CorrectGuess - Game Over State");
  assertEquals(`Congratulations! You guessed the word: APPLE`, messageAreaElement.textContent, "testHandleGuess_CorrectGuess - Win Message");
}

function testHandleGuess_AllIncorrect() {
  resetGameStateForTest();
  targetWord = "apple";
  const guess = "brick";
  const feedback = handleGuess(guess);
  const expectedFeedback = [
    { letter: 'b', type: 'incorrect-letter' },
    { letter: 'r', type: 'incorrect-letter' },
    { letter: 'i', type: 'incorrect-letter' },
    { letter: 'c', type: 'incorrect-letter' },
    { letter: 'k', type: 'incorrect-letter' },
  ];
  assertEquals(expectedFeedback, feedback, "testHandleGuess_AllIncorrect - Feedback");
  assertEquals(false, gameOver, "testHandleGuess_AllIncorrect - Game Over State");
}

function testHandleGuess_CorrectLettersCorrectPosition() {
  resetGameStateForTest();
  targetWord = "apple";
  const guess = "apric"; // AP are correct position
  const feedback = handleGuess(guess);
  // `handleGuess` populates feedbackResults in order, so we expect full array
  const expectedFeedback = [
    { letter: 'a', type: 'correct-position' },
    { letter: 'p', type: 'correct-position' },
    { letter: 'r', type: 'incorrect-letter' },
    { letter: 'i', type: 'incorrect-letter' },
    { letter: 'c', type: 'incorrect-letter' },
  ];
  assertEquals(expectedFeedback, feedback, "testHandleGuess_CorrectLettersCorrectPosition - Feedback");
}

function testHandleGuess_CorrectLettersWrongPosition() {
  resetGameStateForTest();
  targetWord = "apple";
  const guess = "leapt"; // L, E, A, P are in word but wrong position
  const feedback = handleGuess(guess);
   const expectedFeedback = [
    { letter: 'l', type: 'correct-letter' },
    { letter: 'e', type: 'correct-letter' },
    { letter: 'a', type: 'correct-letter' },
    { letter: 'p', type: 'correct-letter' },
    { letter: 't', type: 'incorrect-letter' },
  ];
  assertEquals(expectedFeedback, feedback, "testHandleGuess_CorrectLettersWrongPosition - Feedback");
}

function testHandleGuess_MixedFeedback() {
  resetGameStateForTest();
  targetWord = "store";
  const guess = "sport"; // S, O, R correct position; P not in word; T present but misplaced
  const feedback = handleGuess(guess);
  const expectedFeedback = [
    { letter: 's', type: 'correct-position' },
    { letter: 'p', type: 'incorrect-letter' },
    { letter: 'o', type: 'correct-position' },
    { letter: 'r', type: 'correct-position' },
    { letter: 't', type: 'correct-letter' },
  ];
  assertEquals(expectedFeedback, feedback, "testHandleGuess_MixedFeedback - Feedback");
}

function testHandleGuess_DuplicateLetters_TargetHasMore() {
    resetGameStateForTest();
    targetWord = "apple"; // Two 'p's
    const guess = "apply"; // One 'p'
    const feedback = handleGuess(guess);
    const expectedApply = [
        { letter: 'a', type: 'correct-position' },
        { letter: 'p', type: 'correct-position' },
        { letter: 'p', type: 'correct-position' },
        { letter: 'l', type: 'correct-position' },
        { letter: 'y', type: 'incorrect-letter' },
    ];
    assertEquals(expectedApply, feedback, "testHandleGuess_DuplicateLetters_TargetHasMore (APPLE/APPLY) - Feedback");

    // target "apple", guess "aples": A,P green; L,E yellow; S gray
    resetGameStateForTest();
    targetWord = "apple";
    const guess_aples = "aples"; // A,P correct; L,E yellow; S red
    const feedback_aples = handleGuess(guess_aples);
    const expected_aples = [
        { letter: 'a', type: 'correct-position' },
        { letter: 'p', type: 'correct-position' },
        { letter: 'l', type: 'correct-letter' },
        { letter: 'e', type: 'correct-letter' },
        { letter: 's', type: 'incorrect-letter' },
    ];
    assertEquals(expected_aples, feedback_aples, "testHandleGuess_DuplicateLetters_TargetHasMore (APPLE/APLES) - Feedback");
}


function testHandleGuess_DuplicateLetters_GuessHasMore() {
    resetGameStateForTest();
    targetWord = "apply";
    const guess = "apple";
    // target: a p p l y, guess: a p p l e -> first four letters align exactly, 'e' is absent
    const feedback = handleGuess(guess);
    const expectedFeedback = [
        { letter: 'a', type: 'correct-position' },
        { letter: 'p', type: 'correct-position' },
        { letter: 'p', type: 'correct-position' },
        { letter: 'l', type: 'correct-position' },
        { letter: 'e', type: 'incorrect-letter' },
    ];
    assertEquals(expectedFeedback, feedback, "testHandleGuess_DuplicateLetters_GuessHasMore (APPLY/APPLE) - Feedback");
}


function testInputValidation_InvalidLength() {
  resetGameStateForTest();
  currentGuessLetters = ['f', 'o', 'u', 'r'];
  processSubmit(); // Should call displayMessage
  assertEquals("Not enough letters. Please enter a 5-letter word.", messageAreaElement.textContent, "testInputValidation_InvalidLength - Message");
  assertEquals(0, currentAttempt, "testInputValidation_InvalidLength - Attempt not incremented");

  resetGameStateForTest();
  currentGuessLetters = ['t', 'o', 'o', 'l', 'o', 'n', 'g']; // This state shouldn't be reachable with new input handling
                                                          // but processSubmit should still protect
  // Simulate this state for processSubmit as handleKeyInput prevents >5 letters
  // For this test, we'll directly set currentGuessLetters and call processSubmit.
  // However, handleKeyInput is the primary guard.
  // Let's test handleKeyInput instead for overfilling.
  currentGuessLetters = ['l', 'e', 't', 't', 'r'];
  handleKeyInput('s'); // Try to add 6th letter
  assertEquals(5, currentGuessLetters.length, "testInputValidation_TooLong_ViaHandleKeyInput - Length");
  assertEquals("Max letters reached for this guess.", messageAreaElement.textContent, "testInputValidation_TooLong_ViaHandleKeyInput - Message");

}

function testInputValidation_NotInWordList() {
  resetGameStateForTest();
  targetWord = "crane";
  currentGuessLetters = ['z','z','z','z','z'];
  processSubmit();
  assertEquals("Not in word list.", messageAreaElement.textContent, "testInputValidation_NotInWordList - Message");
  assertEquals(0, currentAttempt, "testInputValidation_NotInWordList - Attempt not consumed");

  currentGuessLetters = ['c','r','a','n','e'];
  processSubmit();
  assertEquals(true, gameOver, "testInputValidation_NotInWordList - Real word accepted");
}

function testInputValidation_InvalidChars() {
  resetGameStateForTest();
  targetWord = "tests";
  // Simulate typing 'appl3' via handleKeyInput
  handleKeyInput('a');
  handleKeyInput('p');
  handleKeyInput('p');
  handleKeyInput('l');
  handleKeyInput('3'); // handleKeyInput filters this out
  
  assertEquals(4, currentGuessLetters.length, "testInputValidation_InvalidChars - Length after typing 'appl3'");
  assertEquals(['a','p','p','l'], currentGuessLetters, "testInputValidation_InvalidChars - currentGuessLetters after 'appl3'");

  // Test submitting 'appl' (which is what would be there)
  processSubmit();
  assertEquals("Not enough letters. Please enter a 5-letter word.", messageAreaElement.textContent, "testInputValidation_InvalidChars - Message after submitting 'appl'");


  // To directly test handleGuess with non-alpha (though UI should prevent it)
  resetGameStateForTest();
  targetWord = "tests";
  currentGuessLetters = ['a','p','p','l','3']; // Force this state
  const feedback = handleGuess(); // Process currentGuessLetters
  const expectedFeedback = [
    { letter: 'a', type: 'incorrect-letter' },
    { letter: 'p', type: 'incorrect-letter' },
    { letter: 'p', type: 'incorrect-letter' },
    { letter: 'l', type: 'incorrect-letter' },
    { letter: '3', type: 'incorrect-letter' }, // Assuming '3' is treated as a character to check
  ];
  assertEquals(expectedFeedback, feedback, "testInputValidation_InvalidChars - Feedback for 'appl3'");
}


function testWinCondition() {
  resetGameStateForTest();
  targetWord = "bingo";
  currentGuessLetters = ['b','i','n','g','o'];
  handleGuess(); 
  assertEquals(true, gameOver, "testWinCondition - Game Over State");
  assertEquals(`Congratulations! You guessed the word: BINGO`, messageAreaElement.textContent, "testWinCondition - Win Message");
}

function testLossCondition() {
  resetGameStateForTest();
  targetWord = "world";
  const guesses = [
    ['g','u','e','s','s'], ['t','e','s','t','s'], ['w','o','r','d','z'], // 'z' to make it different from target
    ['h','e','l','l','o'], ['m','a','y','b','e'], ['f','i','n','a','l']
  ]; 
  guesses.forEach(gArray => {
    if (!gameOver) {
      currentGuessLetters = gArray;
      handleGuess();
    }
  });
  assertEquals(true, gameOver, "testLossCondition - Game Over State");
  assertEquals(`Game over. The word was: WORLD`, messageAreaElement.textContent, "testLossCondition - Loss Message");
  assertEquals(attemptsRemaining, currentAttempt, "testLossCondition - Attempts used");
}


function runAllTests() {
  // Reset counters
  testsPassed = 0;
  testsFailed = 0;
  console.log("--- Running Unit Tests ---");

  // Ensure DOM elements are available for tests that might use them indirectly
  // (e.g. through handleGuess -> displayMessage)
  gameGridElement = document.getElementById('game-grid');
  guessInputElement = document.getElementById('guess-input');
  messageAreaElement = document.getElementById('message-area');


  testHandleGuess_CorrectGuess();
  testHandleGuess_AllIncorrect();
  testHandleGuess_CorrectLettersCorrectPosition();
  testHandleGuess_CorrectLettersWrongPosition();
  testHandleGuess_MixedFeedback();
  testHandleGuess_DuplicateLetters_TargetHasMore();
  testHandleGuess_DuplicateLetters_GuessHasMore();
  
  // Input validation tests (rely on guessInputElement and messageAreaElement)
  if (guessInputElement && messageAreaElement) {
    testInputValidation_InvalidLength();
    testInputValidation_NotInWordList();
    testInputValidation_InvalidChars(); // Checks behavior with non-alpha
  } else {
    console.warn("Skipping input validation tests as DOM elements not found.");
  }

  testWinCondition();
  testLossCondition();

  console.log("--- Test Summary ---");
  console.log(`Total Tests: ${testsPassed + testsFailed}`);
  console.log(`%cPassed: ${testsPassed}`, "color: green;");
  if (testsFailed > 0) {
    console.log(`%cFailed: ${testsFailed}`, "color: red;");
  } else {
    console.log("All tests passed!");
  }
  console.log("----------------------");

  // Restore a playable game state, since the tests scribble over the live board
  startNewGame();
}
