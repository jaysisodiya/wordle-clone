// JavaScript for Wordle game logic will be added here

const words = [
  "apple",
  "grape",
  "mango",
  "melon",
  "peach",
  "pears",
  "plums",
  "guava",
  "lemon",
  "berry"
];

// --- DOM Elements ---
let gameGridElement;
let guessInputElement; // This is the text input field, might be less used with on-screen keyboard
let submitGuessButton;
let messageAreaElement;
let newGameButton;
let keyboardContainer;

// --- Game State ---
const words = [
  "apple", "grape", "mango", "melon", "peach",
  "pears", "plums", "guava", "lemon", "berry"
];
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
            // Clear existing feedback first, but don't remove 'key' or 'key-special'
            keyElement.classList.remove('correct-position', 'correct-letter', 'incorrect-letter');
            
            // Apply new feedback, prioritizing green, then yellow
            // Only update if new feedback is "better" or key hasn't been colored yet
            const existingStyles = keyElement.classList;
            if (fb.type === 'correct-position') {
                keyElement.classList.add('correct-position');
            } else if (fb.type === 'correct-letter' && !existingStyles.contains('correct-position')) {
                keyElement.classList.add('correct-letter');
            } else if (fb.type === 'incorrect-letter' && !existingStyles.contains('correct-position') && !existingStyles.contains('correct-letter')) {
                keyElement.classList.add('incorrect-letter');
            }
        }
    });
}


function handleGuess() {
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
  
  handleGuess(); // Uses currentGuessLetters
  // No need to clear input field as it's not the primary input method anymore
  // If the game is not over, prepare for the next guess by ensuring the grid is ready.
  if (!gameOver) {
      updateGridDisplay(); // Clears the current row for the next input if needed, or shows empty state.
  }
}

function startNewGame() {
  selectRandomWord();
  attemptsRemaining = 6; // Reset attempts
  currentAttempt = 0;
  gameOver = false;
  createGameGrid(); // Re-creates the grid (clears old cells and classes)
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
  const runTestsButton = document.getElementById('run-tests-button');

  // Event Listeners
  submitGuessButton.addEventListener('click', processSubmit);
  guessInputElement.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      processSubmit();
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
  const guess = "sport"; // S correct, P wrong pos, O correct, R wrong pos, T incorrect
  const feedback = handleGuess(guess);
  const expectedFeedback = [
    { letter: 's', type: 'correct-position' },
    { letter: 'p', type: 'correct-letter' },
    { letter: 'o', type: 'correct-position' },
    { letter: 'r', type: 'correct-letter' },
    { letter: 't', type: 'incorrect-letter' },
  ];
  assertEquals(expectedFeedback, feedback, "testHandleGuess_MixedFeedback - Feedback");
}

function testHandleGuess_DuplicateLetters_TargetHasMore() {
    resetGameStateForTest();
    targetWord = "apple"; // Two 'p's
    const guess = "apply"; // One 'p'
    const feedback = handleGuess(guess);
    const expectedFeedback = [
        { letter: 'a', type: 'correct-position' },
        { letter: 'p', type: 'correct-position' }, // This 'p' matches the first 'p' in apple
        { letter: 'p', type: 'incorrect-letter' }, // This 'p' in guess doesn't match the second 'p' in apple (which is targetWordLetters[2])
                                                // nor is it present elsewhere after first 'p' is used.
                                                // Correction: 'p' is in targetWord. The second 'p' in apple.
        { letter: 'l', type: 'correct-position' },
        { letter: 'y', type: 'incorrect-letter' },
    ];
    // Correcting expected for "apply" vs "apple"
    // A (pos 0) -> correct-position
    // P (pos 1) -> correct-position (matches first P in apple)
    // P (pos 2) -> correct-letter (matches second P in apple at pos 2, but guess P is at pos 1)
    // L (pos 3) -> correct-position
    // Y (pos 4) -> incorrect-letter

    // Let's re-trace handleGuess logic for target "apple", guess "apply"
    // targetWordLetters = ['a', 'p', 'p', 'l', 'e']
    // guessLetters = ['a', 'p', 'p', 'l', 'y']
    // Pass 1 (Greens):
    // guess[0] 'a' == target[0] 'a' -> feedback[0] = {type: 'correct-position'}, target[0]=null, guess[0]=null
    // guess[1] 'p' == target[1] 'p' -> feedback[1] = {type: 'correct-position'}, target[1]=null, guess[1]=null
    // guess[2] 'p' != target[2] 'p' (target[2] is 'p', guess[2] is 'p'. This should be green)
    // Oh, my manual trace for "apply" was wrong, it should be:
    // target "apple", guess "apply"
    // a -> green (target: [null,p,p,l,e], guess: [null,p,p,l,y])
    // p -> green (target: [null,null,p,l,e], guess: [null,null,p,l,y])
    // p -> green (target: [null,null,null,l,e], guess: [null,null,null,l,y])
    // l -> green (target: [null,null,null,null,e], guess: [null,null,null,null,y])
    // y -> incorrect
    // So the previous expected was for a different case. Let's use a better example or fix this one.
    // New example for TargetHasMore: target "APPLE", guess "APLES" (swap P and L)
    // A (pos 0) -> green
    // P (pos 1) -> green
    // L (pos 2) -> yellow (target has L at 3)
    // E (pos 3) -> yellow (target has E at 4)
    // S (pos 4) -> red

    targetWord = "apple"; guess = "aples"; // A,P correct; L,E yellow; S red
    const feedback_aples = handleGuess(guess);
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
    targetWord = "apply"; // One 'p'
    const guess = "apple";   // Two 'p's
    // target: a p p l y, guess: a p p l e
    // Trace: target: apply, guess: apple
    // a -> green, target: [null,p,p,l,y], guess: [null,p,p,l,e]
    // p -> green, target: [null,null,p,l,y], guess: [null,null,p,l,e]
    // p -> yellow (target[2] is 'p', guess[2] is 'p'. no, target[2] is 'l'. guess[2] is 'p'. target.indexOf('p') is 1, but target[1] is null.
    // After greens:
    // targetWordLetters = [null, null, 'l', 'y', 'e'] (using apply as target)
    // guessLetters = [null, null, 'p', 'l', 'e']
    // feedbackResults = [{a, cp}, {p, cp}, UNDEFINED, UNDEFINED, UNDEFINED]
    // Second Pass (Yellows for guess "apple" vs target "apply"):
    // i = 0, guessLetters[0] is null
    // i = 1, guessLetters[1] is null
    // i = 2, guessLetters[2] is 'p'. targetWordLetters.indexOf('p') is -1. So feedback[2] = {p, incorrect}
    // i = 3, guessLetters[3] is 'l'. targetWordLetters.indexOf('l') is 2. So feedback[3] = {l, cl}, targetWordLetters[2] = null
    // i = 4, guessLetters[4] is 'e'. targetWordLetters.indexOf('e') is 4. So feedback[4] = {e, cl}, targetWordLetters[4] = null
    // Expected: A(cp), P(cp), P(incorrect), L(cl), E(cl)
    const feedback = handleGuess(guess);
    const expectedFeedback = [
        { letter: 'a', type: 'correct-position' },
        { letter: 'p', type: 'correct-position' },
        { letter: 'p', type: 'incorrect-letter' },
        { letter: 'l', type: 'correct-letter' },
        { letter: 'e', type: 'correct-letter' },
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
  
  // Optionally, restore to a playable game state
  // startNewGame(); 
}
