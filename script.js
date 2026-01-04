// DOM Element Selectors
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const resultContainer = document.getElementById('result-container');
const messageContainer = document.getElementById('message-container');
const wordText = document.getElementById('word-text');
const phoneticText = document.getElementById('phonetic-text');
const playAudioBtn = document.getElementById('play-audio');
const meaningsContainer = document.getElementById('meanings-container');

let audioUrl = ""; 

// Handle form submission
searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const word = searchInput.value.trim();
    if (word) {
        fetchData(word);
    }
});

// Fetch function using Dictionary API
async function fetchData(word) {
    // Reset UI state
    messageContainer.innerHTML = "Searching...";
    messageContainer.className = "message";
    resultContainer.style.display = "none";

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        
        if (!response.ok) throw new Error("Not found");

        const data = await response.json();
        renderResult(data[0]);
        messageContainer.innerHTML = ""; // Clear message
    } catch (error) {
        messageContainer.innerHTML = `No results found for "${word}".`;
        messageContainer.classList.add("error");
    }
}

// Update the DOM with fetched data
function renderResult(data) {
    wordText.textContent = data.word;
    
    // Find phonetic text
    phoneticText.textContent = data.phonetic || "";

    // Find audio 
    const audioObj = data.phonetics.find(p => p.audio !== "");
    audioUrl = audioObj ? audioObj.audio : "";
    playAudioBtn.style.visibility = audioUrl ? "visible" : "hidden";

    // Clear and build meanings
    meaningsContainer.innerHTML = "";
    data.meanings.forEach(meaning => {
        const section = document.createElement('div');
        
        section.innerHTML = `
            <p class="part-of-speech">${meaning.partOfSpeech}</p>
            <ul class="meaning-list">
                ${meaning.definitions.slice(0, 3).map(d => `<li>${d.definition}</li>`).join('')}
            </ul>
        `;

        if (meaning.synonyms.length > 0) {
            const syns = document.createElement('p');
            syns.className = 'synonyms';
            syns.innerHTML = `<span>Synonyms:</span> ${meaning.synonyms.slice(0, 5).join(', ')}`;
            section.appendChild(syns);
        }

        meaningsContainer.appendChild(section);
    });

    resultContainer.style.display = "block";
}

playAudioBtn.addEventListener('click', () => {
    if (audioUrl) {
        new Audio(audioUrl).play();
    }
});