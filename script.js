// --- Core MAZE Logic Functions ---

/**
 * Creates the HTML for a <select> element (dropdown) for scoring.
 */
function createDropdown(correctWord, pool) {
  let distractors = [];
  while (distractors.length < 2) {
    const randomWord = pool[Math.floor(Math.random() * pool.length)];
    if (randomWord !== correctWord && !distractors.includes(randomWord)) {
      distractors.push(randomWord);
    }
  }

  const choices = [correctWord, ...distractors];

  // Shuffle the choices randomly
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }

  let optionsHTML = `<option value="" disabled selected>—</option>`; // Placeholder

  choices.forEach((choice) => {
    optionsHTML += `<option value="${choice}">${choice}</option>`;
  });

  return `<select class="maze-dropdown" data-correct-word="${correctWord}">${optionsHTML}</select>`;
}

/**
 * Function to perform the MAZE passage generation.
 */
function generateMazeContent() {
  const input = document.getElementById('passageInput').value.trim();
  if (!input) {
    alert('Please paste a passage into the text area.');
    return '';
  }

  const distractorPool = [
    'a',
    'the',
    'is',
    'was',
    'and',
    'but',
    'for',
    'run',
    'jump',
    'big',
    'small',
    'fast',
    'slow',
    'happy',
    'sad',
    'walk',
    'see',
    'look',
  ];
  const sentences = input.split(/([.!?])/);
  let passageHTML = '';
  let firstSentence = true;

  for (let i = 0; i < sentences.length; i += 2) {
    let sentenceText = sentences[i].trim();
    let punctuation = i + 1 < sentences.length ? sentences[i + 1] : '';

    if (sentenceText.length === 0) continue;

    if (firstSentence) {
      passageHTML += sentenceText + punctuation + ' ';
      firstSentence = false;
      continue;
    }

    let words = sentenceText.match(/\b\w+\b/g);

    if (!words) {
      passageHTML += sentenceText + punctuation + ' ';
      continue;
    }

    let processedSentenceHTML = '';
    let wordCounter = 0;
    let lastMatchEnd = 0;

    for (let j = 0; j < words.length; j++) {
      const word = words[j];
      const wordStart = sentenceText.indexOf(word, lastMatchEnd);
      const wordEnd = wordStart + word.length;

      processedSentenceHTML += sentenceText.substring(lastMatchEnd, wordStart);
      wordCounter++;

      if (wordCounter % 7 === 0) {
        processedSentenceHTML += createDropdown(word, distractorPool);
      } else {
        processedSentenceHTML += word;
      }

      lastMatchEnd = wordEnd;
    }

    processedSentenceHTML += sentenceText.substring(lastMatchEnd);
    passageHTML += processedSentenceHTML + punctuation + ' ';
  }

  // Wrap the final passage in a container and add the scoring UI elements
  const finalHTML =
    `<div class="maze-passage-content">${passageHTML}</div>` +
    `<div style="margin-top: 20px;"><button onclick="checkAnswers()">Check Answers</button></div>` +
    `<div id="scoreOutput" style="font-weight: bold; margin-top: 10px;"></div>`;

  return finalHTML;
}

// --- Teacher Control Function (Run on generator.html) ---

function saveAndOpenPassage() {
  const title =
    document.getElementById('passageTitle').value.trim() ||
    'MAZE Passage Activity';
  const mazeContent = generateMazeContent();

  if (mazeContent) {
    // Save BOTH the title and the content as a single JSON object
    const dataToSave = JSON.stringify({
      title: title,
      content: mazeContent,
    });

    localStorage.setItem('currentMazePassageData', dataToSave);
    window.open('passage.html', '_blank');

    document.getElementById(
      'feedback',
    ).innerHTML = `✅ Passage **"${title}"** generated and saved! Now share the URL of the new tab with students.`;
  }
}

// --- Student Scoring Function (Run on passage.html) ---

function checkAnswers() {
  // ... (checkAnswers function remains unchanged, as it still operates on the DOM) ...
  const dropdowns = document.querySelectorAll('.maze-dropdown');
  let correctCount = 0;
  let totalCount = dropdowns.length;

  dropdowns.forEach((dropdown) => {
    const selectedValue = dropdown.value;
    const correctAnswer = dropdown.getAttribute('data-correct-word');

    dropdown.style.backgroundColor = '';
    dropdown.style.borderColor = '';

    if (selectedValue === correctAnswer) {
      correctCount++;
      dropdown.style.backgroundColor = '#d4edda';
      dropdown.style.borderColor = '#c3e6cb';
    } else if (selectedValue !== '') {
      dropdown.style.backgroundColor = '#f8d7da';
      dropdown.style.borderColor = '#f5c6cb';
    }
  });

  const scorePercent =
    totalCount > 0 ? ((correctCount / totalCount) * 100).toFixed(0) : 0;
  const scoreOutput = document.getElementById('scoreOutput');

  if (scoreOutput) {
    scoreOutput.innerHTML = `You scored **${correctCount} out of ${totalCount}** (${scorePercent}%).`;
  }
}

// --- Student Page Load Function (Run on passage.html) ---

function loadMazePassage() {
  // Retrieve the data object instead of just the content
  const storedData = localStorage.getItem('currentMazePassageData');
  const container = document.getElementById('mazeContainer');
  const pageTitleElement = document.getElementById('pageTitle');
  const mainTitleElement = document.getElementById('mainTitle');

  if (storedData) {
    const data = JSON.parse(storedData);

    // 1. Set the browser tab title
    document.title = data.title;

    // 2. Set the main page heading
    mainTitleElement.textContent = data.title;

    // 3. Insert the content
    container.innerHTML = data.content;
  } else {
    document.title = 'MAZE Passage - Error';
    mainTitleElement.textContent = 'Error: No Passage Found';
    container.innerHTML =
      '<p>The teacher needs to generate and save the passage first using the generator page, then reload this page.</p>';
  }
}
