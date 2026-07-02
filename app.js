document.addEventListener("DOMContentLoaded", () => {
    const welcomeScreen = document.getElementById("welcome-screen");
    const gameScreen = document.getElementById("game-screen");
    const resultScreen = document.getElementById("result-screen");
    
    const startBtn = document.getElementById("start-btn");
    const restartBtn = document.getElementById("restart-btn");
    const nextBtn = document.getElementById("next-btn");
    const prevBtn = document.getElementById("prev-btn");
    
    const questionText = document.getElementById("question-text");
    const scoreBadgeEl = document.querySelector(".score-badge");
    const finalScoreEl = document.getElementById("final-score");
    const totalTextEl = document.getElementById("total-text");
    const resultFeedbackEl = document.getElementById("result-feedback");
    const progressBar = document.getElementById("progress-bar");
    const candidateCards = document.querySelectorAll(".candidate-card");
    const resultsBreakdown = document.getElementById("results-breakdown");

    let questionsPool = [];
    let currentQuestionIndex = 0;
    let userAnswers = []; // Guardará lo que marca el usuario para poder ir atrás
    let score = 0;

    const baseDeDatos = [
        { "id": 1, "dato": "Ha estudiado técnico veterinario.", "correcta": "luis" },
        { "id": 2, "dato": "Tiene miedo a meterse en lo hondo del mar.", "correcta": "luis" },
        { "id": 3, "dato": "Además de amiga, es mi jefita.", "correcta": "rocio" },
        { "id": 4, "dato": "Su hijo perruno se llama Gofre.", "correcta": "rocio" },
        { "id": 5, "dato": "Le encantan las cosas de miedo.", "correcta": "rocio" },
        { "id": 6, "dato": "Trabaja en hacienda… ¡cuidadito!", "correcta": "bego" },
        { "id": 7, "dato": "Mejor amiga de la cerveza.", "correcta": "bego" },
        { "id": 8, "dato": "Única asistente a mis competiciones y exhibiciones de mis niñas.", "correcta": "bego" },
        { "id": 9, "dato": "Es la más peleona. La avala su famosa frase: 'Tú no sabes de dónde soy'.", "correcta": "julia" },
        { "id": 10, "dato": "Participó en la ruleta de la suerte.", "correcta": "julia" },
        { "id": 11, "dato": "Ella creó el refranero español y los dichos populares.", "correcta": "julia" },
        { "id": 12, "dato": "Puede con todo… menos con un vómito.", "correcta": "elena" },
        { "id": 13, "dato": "Reúne más % de colágeno de las aquí presentes.", "correcta": "elena" },
        { "id": 14, "dato": "Le enternecen los niños pequeños con gafas.", "correcta": "elena" },
        { "id": 15, "dato": "Es la pesadilla de un camarero torpe: doble de carga de café, con muy poca leche, en taza.", "correcta": "patri" },
        { "id": 16, "dato": "Madrugadora por excelencia.", "correcta": "patri" },
        { "id": 17, "dato": "Pionera en el club de escalada.", "correcta": "patri" },
        { "id": 18, "dato": "Le hicieron una cámara oculta (y no firmó para su emisión).", "correcta": "tere" },
        { "id": 19, "dato": "Su comida favorita es el puré de verdura.", "correcta": "tere" },
        { "id": 20, "dato": "De pequeña creía que las madres no hacían pis.", "correcta": "tere" },
        { "id": 21, "dato": "Se comería feliz un cocido aun a 40º en julio.", "correcta": "luis" }
    ];

    startBtn.addEventListener("click", initGame);
    restartBtn.addEventListener("click", () => {
        resultScreen.classList.add("hidden");
        welcomeScreen.classList.remove("hidden");
    });
    
    // NAVEGACIÓN: Siguiente
    nextBtn.addEventListener("click", () => {
        if (currentQuestionIndex < questionsPool.length - 1) {
            currentQuestionIndex++;
            renderNextQuestion();
        } else {
            endGame(); // Si es la última pregunta, termina el juego
        }
    });

    // NAVEGACIÓN: Atrás
    prevBtn.addEventListener("click", () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderNextQuestion();
        }
    });

    function initGame() {
        const checkboxes = document.querySelectorAll(".check-item input[type='checkbox']:checked");
        const activePlayers = Array.from(checkboxes).map(cb => cb.value);

        if (activePlayers.length < 2) {
            alert("¡Tenéis que ser al menos 2 para jugar!");
            return;
        }

        // Filtramos las preguntas de las chicas que están jugando
        questionsPool = baseDeDatos.filter(q => activePlayers.includes(q.correcta));
        shuffleArray(questionsPool);
        
        // Creamos un array vacío para guardar las respuestas marcadas
        userAnswers = new Array(questionsPool.length).fill(null);

        // Ocultar/Mostrar fotos de la cuadrícula
        candidateCards.forEach(card => {
            const person = card.getAttribute("data-person");
            if (activePlayers.includes(person)) {
                card.style.display = "flex"; 
            } else {
                card.style.display = "none"; 
            }
        });

        currentQuestionIndex = 0;
        
        welcomeScreen.classList.add("hidden");
        resultScreen.classList.add("hidden");
        gameScreen.classList.remove("hidden");
        
        renderNextQuestion();
    }

    function renderNextQuestion() {
        resetCardsUI();

        // Actualizar barra de progreso
        const progressPercentage = (currentQuestionIndex / questionsPool.length) * 100;
        progressBar.style.width = `${progressPercentage}%`;

        // Mostrar texto de la pregunta
        const currentQuestion = questionsPool[currentQuestionIndex];
        questionText.textContent = currentQuestion.dato;
        
        // Mantener el misterio: mostramos "Dato X de Y" en lugar de los puntos
        scoreBadgeEl.innerHTML = `Dato ${currentQuestionIndex + 1} de ${questionsPool.length}`;

        // Si ya habíamos respondido a esto (porque fuimos hacia atrás), recuperar selección
        const previousAnswer = userAnswers[currentQuestionIndex];
        if (previousAnswer) {
            const selectedCard = document.querySelector(`.candidate-card[data-person="${previousAnswer}"]`);
            if (selectedCard) selectedCard.classList.add("is-selected");
            nextBtn.classList.remove("hidden");
        } else {
            nextBtn.classList.add("hidden"); // Ocultamos siguiente si no hay respuesta
        }

        // Mostrar flecha Atrás solo si no estamos en la primera pregunta
        if (currentQuestionIndex > 0) {
            prevBtn.classList.remove("hidden");
        } else {
            prevBtn.classList.add("hidden");
        }
    }

    candidateCards.forEach(card => {
        card.addEventListener("click", () => {
            // Quitamos la selección de todas y la ponemos en la que acabamos de tocar
            resetCardsUI();
            card.classList.add("is-selected");
            
            // Guardamos la respuesta del usuario
            const selectedPerson = card.getAttribute("data-person");
            userAnswers[currentQuestionIndex] = selectedPerson;

            // Mostramos el botón de siguiente
            nextBtn.classList.remove("hidden");
        });
    });

    function resetCardsUI() {
        candidateCards.forEach(card => {
            card.classList.remove("is-selected");
        });
    }

    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    function endGame() {
        // Al terminar, calculamos la puntuación revisando el array de userAnswers
        score = 0;
        resultsBreakdown.innerHTML = "";

        for (let i = 0; i < questionsPool.length; i++) {
            const q = questionsPool[i];
            const selected = userAnswers[i];
            const isCorrect = (selected === q.correcta);
            
            if (isCorrect) score++;

            // Construir el desglose final
            const div = document.createElement("div");
            div.className = `breakdown-item ${isCorrect ? 'correct-item' : 'incorrect-item'}`;
            div.innerHTML = `
                <p class="breakdown-dato">"${q.dato}"</p>
                <div class="breakdown-details">
                    <span class="detail-yours">Elegiste a: <strong>${capitalize(selected)}</strong></span>
                    ${!isCorrect ? `<span class="detail-correct">En realidad era: <strong>${capitalize(q.correcta)}</strong></span>` : ''}
                </div>
            `;
            resultsBreakdown.appendChild(div);
        }

        progressBar.style.width = "100%";
        gameScreen.classList.add("hidden");
        resultScreen.classList.remove("hidden");
        
        finalScoreEl.textContent = score;
        totalTextEl.textContent = `Respuestas correctas de ${questionsPool.length}`;
        
        const ratio = score / questionsPool.length;

        if (ratio === 1) {
            resultFeedbackEl.textContent = "¡Increíble! Eres la enciclopedia oficial del grupo de amigas. ¡Un pleno!";
            startEmojiRain(); 
        } else if (ratio >= 0.6) {
            resultFeedbackEl.textContent = "¡Muy bien! Se nota que prestas atención a los chismes.";
        } else {
            resultFeedbackEl.textContent = "¡Vaya! Podrías estar entre asesinos y tú tan pichi. Te falta asistir a un par de cumples más.";
        }
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function startEmojiRain() {
        const emojis = ['💅', '💖', '✨', '👑', '🥂', '🎀', '🌸', '💃'];
        const duration = 5000; 
        const end = Date.now() + duration;

        (function frame() {
            createEmoji(emojis[Math.floor(Math.random() * emojis.length)]);
            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }

    function createEmoji(emojiChar) {
        const emoji = document.createElement("div");
        emoji.classList.add("emoji-girlie");
        emoji.innerText = emojiChar;
        emoji.style.left = Math.random() * 100 + "vw"; 
        emoji.style.animationDuration = (Math.random() * 2 + 3) + "s"; 
        document.body.appendChild(emoji);

        setTimeout(() => {
            emoji.remove();
        }, 5000);
    }
});