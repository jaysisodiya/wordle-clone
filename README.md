# Wordle Clone

A small browser Wordle clone with no dependencies and no build step: `index.html`, `style.css`, `script.js`, `words.js`.

`words.js` holds the word lists: `ANSWER_WORDS` (2315 possible target words) and `VALID_GUESS_WORDS` (14855 words accepted as guesses).

## Running

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

## Playing

- Type with your keyboard or click the on-screen keyboard.
- `Enter` submits a guess, `Backspace` deletes a letter.
- Tiles and keys are colored green (right letter, right spot), yellow (right letter, wrong spot) or gray (not in the word).
- **New Game** restarts with a new target word.

## Tests

Click **Run Tests** and read results in the browser console, or syntax-check with `node --check script.js`.
