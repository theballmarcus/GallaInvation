const questions = [
  {
    text: "1. Var den gule Porsche, som vi så, flot?",
    image: "/static/prosche.avif",
    imageAlt: "Den gule Porsche",
    options: [
      { label: "Ja", value: "ja" },
      { label: "Nej", value: "nej" },
    ],
    correct: "ja",
    wrongComments: [
      "Nej? Har du set den i sollys?! Prøv igen 😄",
      "Det var en porsche... en gul en... den var virkelig flot. Prøv igen.",
      "Jeg accepterer mange holdninger... men ikke den her.",
      "Dommerpanelet siger: Forkert svar. Porsche var flot.",
    ],
    rightComment: "Præcis. Det er godt du er enig <3",
  },
  {
    text: "2. Var Marcus hindbærsnitte den flotteste?",
    image: "/static/hindbaersnitter.jpg",
    imageAlt: "Hindværsnitte",
    options: [
      { label: "Ja", value: "ja" },
      { label: "Nej", value: "nej" },
    ],
    correct: "ja",
    wrongComments: [
      "Nej? Min var jo smuk og rund",
      "Den var perfekt rullet ud, og der var ingen sprækker i kanten",
      "Hindbærsnitten blev vurderet af et meget seriøst panel (mig).",
      "Jeg tror altså der er et eller andet galt med din hukommelse her... prøv igen.",
    ],
    rightComment: "Min var helt klart den flotteste - og det ved du tydeligvis også 👍",
  },
  {
    text: "3. Freja burde oftere bage kage til Marcus.",
    image: null,
    imageAlt: "",
    options: [
      { label: "Sandt", value: "sandt" },
      { label: "Falsk", value: "falsk" },
    ],
    correct: "sandt",
    wrongComments: [
      "Hmm... verden har brug for mere kage, ikke mindre.",
      "Forkert. Kagefrekvensen har direkte korrelation med glædesniveauet",
      "Mit bedste argument: Jeg kan godt lide kage",
      "Min hjerne anbefaler atså kraftigt at vi spiser mere kage",
    ],
    rightComment: "Korrekt. Mere kage, mere glæde.",
  },
  {
    text: "4. Er Marcus eller Freja stærkest?",
    image: null,
    imageAlt: "",
    options: [
      { label: "Marcus", value: "marcus" },
      { label: "Freja", value: "freja" },
    ],
    correct: "freja",
    wrongComments: [
      "tak men det er jo ik helt rigtigt... prøv igen",
      "Freja freja freja. du ville vinde enhver armlægningskonkurrence.",
      "...",
      "Sidste hint: Svaret starter med F og ender med reja.",
    ],
    rightComment: "Nemlig. Freja er stærkest.",
  },
];

const progressText = document.getElementById("progressText");
const questionCard = document.getElementById("questionCard");
const questionText = document.getElementById("questionText");
const questionImageWrap = document.getElementById("questionImageWrap");
const questionImage = document.getElementById("questionImage");
const optionsWrap = document.getElementById("optionsWrap");
const commentMessage = document.getElementById("commentMessage");
const introCommentsData = document.getElementById("introCommentsData");
const introSection = document.getElementById("introSection");
const introMessage = document.getElementById("introMessage");
const introProgress = document.getElementById("introProgress");
const introNextButton = document.getElementById("introNextButton");
const quizSection = document.getElementById("quizSection");
const contractSection = document.getElementById("contractSection");

const parseIntroComments = () => {
  if (!introCommentsData) {
    return [];
  }

  try {
    const parsed = JSON.parse(introCommentsData.textContent || "[]");
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter((item) => typeof item === "string" && item.trim())
      .map((item) => item.trim());
  } catch {
    return [];
  }
};

if (questionText && optionsWrap) {
  let currentQuestion = 0;
  const wrongAttempts = new Array(questions.length).fill(0);
  const introComments = parseIntroComments();

  const setComment = (text, style) => {
    commentMessage.textContent = text;
    commentMessage.classList.remove("comment-right", "comment-wrong");

    if (style === "right") {
      commentMessage.classList.add("comment-right");
    }

    if (style === "wrong") {
      commentMessage.classList.add("comment-wrong");
    }
  };

  const renderQuestion = () => {
    const question = questions[currentQuestion];
    progressText.textContent = `Spørgsmål ${currentQuestion + 1} af ${questions.length}`;
    questionText.textContent = question.text;

    if (questionImageWrap && questionImage) {
      if (question.image) {
        questionImage.src = question.image;
        questionImage.alt = question.imageAlt || `Illustration til ${question.text}`;
        questionImageWrap.classList.remove("hidden");
      } else {
        questionImage.removeAttribute("src");
        questionImage.alt = "";
        questionImageWrap.classList.add("hidden");
      }
    }

    optionsWrap.innerHTML = "";

    question.options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option-btn";
      button.textContent = option.label;
      button.addEventListener("click", () => selectAnswer(option.value));
      optionsWrap.appendChild(button);
    });

    setComment("Vælg et svar for at fortsætte.");
  };

  const selectAnswer = (value) => {
    const question = questions[currentQuestion];

    if (value !== question.correct) {
      wrongAttempts[currentQuestion] += 1;
      const messageIndex = Math.min(
        wrongAttempts[currentQuestion] - 1,
        question.wrongComments.length - 1,
      );
      setComment(question.wrongComments[messageIndex], "wrong");

      questionCard.classList.remove("shake");
      void questionCard.offsetWidth;
      questionCard.classList.add("shake");
      return;
    }

    setComment(question.rightComment, "right");

    const allButtons = optionsWrap.querySelectorAll("button");
    allButtons.forEach((button) => {
      button.disabled = true;
    });

    setTimeout(() => {
      currentQuestion += 1;
      if (currentQuestion < questions.length) {
        renderQuestion();
        return;
      }
      unlockContract();
    }, 2000);
  };

  const unlockContract = () => {
    fetch("/unlock", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Kunne ikke låse kontrakten op.");
        }
        return response.json();
      })
      .then((payload) => {
        if (!payload.ok) {
          throw new Error("Serveren afviste oplåsning.");
        }

        quizSection.classList.add("hidden");
        contractSection.classList.remove("hidden");
        contractSection.scrollIntoView({ behavior: "smooth", block: "start" });
      })
      .catch(() => {
        setComment("Der opstod en fejl. Opdater siden og prøv igen.", "wrong");
      });
  };

  const renderIntroStep = (index) => {
    introMessage.textContent = introComments[index];
    introProgress.textContent = `Besked ${index + 1} af ${introComments.length}`;
    introNextButton.textContent =
      index === introComments.length - 1 ? "Videre til spørgsmål" : "Klik videre";
  };

  const showQuiz = () => {
    if (introSection) {
      introSection.classList.add("hidden");
    }
    quizSection.classList.remove("hidden");
    renderQuestion();
    quizSection.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const startIntroFlow = () => {
    if (
      introComments.length === 0 ||
      !introSection ||
      !introMessage ||
      !introProgress ||
      !introNextButton
    ) {
      quizSection.classList.remove("hidden");
      renderQuestion();
      return;
    }

    let currentIntroStep = 0;
    renderIntroStep(currentIntroStep);

    introNextButton.addEventListener("click", () => {
      if (currentIntroStep < introComments.length - 1) {
        currentIntroStep += 1;
        renderIntroStep(currentIntroStep);
        return;
      }

      showQuiz();
    });
  };

  startIntroFlow();
}
