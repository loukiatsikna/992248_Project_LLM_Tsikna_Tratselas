$("document").ready(function () {
  var currentQuestion = 0; // index της τρέχουσας ερώτησης στον πίνακα
  var totalQuestions = 0;
  var all_questions;      // all-questions.json.questions
  var all_questions_en;   // all-questions-en.json.questions
  var all_evidences;
  var all_evidences_en;
  var faq;
  var faq_en;
  var selectedRadioButtonIndex = -1; // index της επιλογής (0-based)

  // ⚠️ ΔΕΝ ορίζουμε εδώ currentLanguage ή toggleLanguage.
  // Τα παίρνουμε από το change-language-functions.js ως global.
  // Υποθέτουμε ότι υπάρχει global μεταβλητή currentLanguage = "greek" | "english"
  // και global συνάρτηση toggleLanguage().

  // Βρίσκει το index μιας ερώτησης σε ΟΠΟΙΑ γλώσσα είναι ενεργή
  function findQuestionIndexById(id) {
    var currentQArray = currentLanguage === "greek" ? all_questions : all_questions_en;
    if (!currentQArray) return -1;
    return currentQArray.findIndex(q => q.id === id);
  }

  // Κρύβει τα κουμπιά πλοήγησης
  function hideFormBtns() {
    $("#nextQuestion").hide();
    $("#backButton").hide();
  }

  // Φόρτωση ερωτήσεων
  function getQuestions() {
    return fetch("question-utils/all-questions.json")
      .then((response) => response.json())
      .then((data) => {
        all_questions = data.questions;
        totalQuestions = all_questions.length;

        return fetch("question-utils/all-questions-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            // Περιμένουμε ίδια δομή με το ελληνικό: { name, questions: [...] }
            all_questions_en = dataEn.questions;
          })
          .catch((error) => {
            console.error("Failed to fetch all-questions-en.json:", error);
            const errorMessage = document.createElement("div");
            errorMessage.textContent = "Error: Failed to fetch all-questions-en.json.";
            $(".question-container").html(errorMessage);
            hideFormBtns();
          });
      })
      .catch((error) => {
        console.error("Failed to fetch all-questions:", error);
        const errorMessage = document.createElement("div");
        errorMessage.textContent = "Error: Failed to fetch all-questions.json.";
        $(".question-container").html(errorMessage);
        hideFormBtns();
      });
  }

  // Φόρτωση δικαιολογητικών
  function getEvidences() {
    return fetch("question-utils/cpsv.json")
      .then((response) => response.json())
      .then((data) => {
        all_evidences = data;

        return fetch("question-utils/cpsv-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            all_evidences_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch cpsv-en:", error);
            const errorMessage = document.createElement("div");
            errorMessage.textContent = "Error: Failed to fetch cpsv-en.json.";
            $(".question-container").html(errorMessage);
            hideFormBtns();
          });
      })
      .catch((error) => {
        console.error("Failed to fetch cpsv:", error);
        const errorMessage = document.createElement("div");
        errorMessage.textContent = "Error: Failed to fetch cpsv.json.";
        $(".question-container").html(errorMessage);
        hideFormBtns();
      });
  }

  // Φόρτωση FAQ
  function getFaq() {
    return fetch("question-utils/faq.json")
      .then((response) => response.json())
      .then((data) => {
        faq = data;
        return fetch("question-utils/faq-en.json")
          .then((response) => response.json())
          .then((dataEn) => {
            faq_en = dataEn;
          })
          .catch((error) => {
            console.error("Failed to fetch faq-en:", error);
            const errorMessage = document.createElement("div");
            errorMessage.textContent = "Error: Failed to fetch faq-en.json.";
            $(".question-container").html(errorMessage);
          });
      })
      .catch((error) => {
        console.error("Failed to fetch faq:", error);
        const errorMessage = document.createElement("div");
        errorMessage.textContent = "Error: Failed to fetch faq.json.";
        $(".question-container").html(errorMessage);
      });
  }

  // Δικαιολογητικά (evidences)
  function getEvidencesById(id) {
    var selectedEvidence =
      (currentLanguage === "greek" ? all_evidences : all_evidences_en)
        .PublicService.evidence.find((e) => e.id == id);

    if (selectedEvidence) {
      const evidenceListElement = document.getElementById("evidences");
      selectedEvidence.evs.forEach((evsItem) => {
        const listItem = document.createElement("li");
        listItem.textContent = evsItem.name;
        evidenceListElement.appendChild(listItem);
      });
    } else {
      console.log(`Evidence block with ID '${id}' not found in cpsv.json.`);
    }
  }

  // FAQ rendering
  function loadFaqs() {
    var faqData = currentLanguage === "greek" ? faq : faq_en;
    var faqTitle = currentLanguage === "greek" ? "Συχνές Ερωτήσεις" : "Frequently Asked Questions";
    var faqElement = document.createElement("div");

    faqElement.innerHTML = `
      <div class="govgr-heading-m language-component" data-component="faq" tabIndex="15">
        ${faqTitle}
      </div>
    `;

    var ft = 16;
    faqData.forEach((faqItem) => {
      var faqSection = document.createElement("details");
      faqSection.className = "govgr-accordion__section";
      faqSection.tabIndex = ft;

      faqSection.innerHTML = `
        <summary class="govgr-accordion__section-summary">
          <h2 class="govgr-accordion__section-heading">
            <span class="govgr-accordion__section-button">
              ${faqItem.question}
            </span>
          </h2>
        </summary>
        <div class="govgr-accordion__section-content">
          <p class="govgr-body">
            ${convertURLsToLinks(faqItem.answer)}
          </p>
        </div>
      `;
      faqElement.appendChild(faqSection);
      ft++;
    });

    $("#faqContainer").html(faqElement);
  }

  function convertURLsToLinks(text) {
    return text.replace(
      /https:\/\/www\.gov\.gr\/[\S]+/g,
      '<a href="$&" target="_blank">myKEPlive</a>.'
    );
  }

  // Φόρτωση ερώτησης
  function loadQuestion(questionIndex, noError) {
    $("#nextQuestion").show();
    if (questionIndex > 0) {
      $("#backButton").show();
    } else {
      $("#backButton").hide();
    }

    var currentQArray = currentLanguage === "greek" ? all_questions : all_questions_en;
    var question = currentQArray[questionIndex];
    var questionElement = document.createElement("div");

    // Αν για κάποιο λόγο δεν υπάρχει ερώτηση
    if (!question) {
      console.error("Question not found at index:", questionIndex, "for language:", currentLanguage);
      $(".question-container").html("Error: Question not found.");
      hideFormBtns();
      return;
    }

    // Έλεγχος τερματισμού
    if (question.type === "end") {
      if (question.id && question.id.startsWith("end_rejection")) {
        skipToEnd(question.text);
      } else if (question.id === "end_success") {
        grantImmediately();
      }
      return;
    }

    const radiosHTML = question.possible_answers.map((option, index) => `
      <div class='govgr-radios__item'>
        <label class='govgr-label govgr-radios__label'>
          ${option.text}
          <input class='govgr-radios__input' type='radio' name='question-option' value='${option.text}' data-index='${index}' />
        </label>
      </div>
    `).join("");

    if (noError) {
      questionElement.innerHTML = `
        <div class='govgr-field'>
          <fieldset class='govgr-fieldset' aria-describedby='radio-country'>
            <legend role='heading' aria-level='1' class='govgr-fieldset__legend govgr-heading-l'>
              ${question.text}
            </legend>
            <div class='govgr-radios' id='radios-${questionIndex}'>
              <ul>${radiosHTML}</ul>
            </div>
          </fieldset>
        </div>
      `;
    } else {
      questionElement.innerHTML = `
        <div class='govgr-field govgr-field__error' id='$id-error'>
          <legend role='heading' aria-level='1' class='govgr-fieldset__legend govgr-heading-l'>
            ${question.text}
          </legend>
          <fieldset class='govgr-fieldset' aria-describedby='radio-error'>
            <legend class='govgr-fieldset__legend govgr-heading-m language-component' data-component='chooseAnswer'>
              Επιλέξτε την απάντησή σας
            </legend>
            <p class='govgr-hint language-component' data-component='oneAnswer'>Μπορείτε να επιλέξετε μόνο μία επιλογή.</p>
            <div class='govgr-radios' id='radios-${questionIndex}'>
              <p class='govgr-error-message'>
                <span class='govgr-visually-hidden language-component' data-component='errorAn'>Λάθος:</span>
                <span class='language-component' data-component='choose'>Πρέπει να επιλέξετε μια απάντηση</span>
              </p>
              ${radiosHTML}
            </div>
          </fieldset>
        </div>
      `;
    }

    $(".question-container").html(questionElement);

    // wire up radios
    selectedRadioButtonIndex = -1;
    $("input.govgr-radios__input[name='question-option']").off("change").on("change", function () {
      selectedRadioButtonIndex = Number($(this).data("index"));
    });

    // προ-επιλογή από sessionStorage
    var saved = sessionStorage.getItem("answer_" + questionIndex);
    if (saved) {
      var idx = Number(saved) - 1; // 0-based
      const $toCheck = $(`input.govgr-radios__input[name='question-option'][data-index='${idx}']`);
      if ($toCheck.length) {
        $toCheck.prop("checked", true);
        selectedRadioButtonIndex = idx;
      }
    }
  }

  function skipToEnd(message) {
    const errorEnd = document.createElement("h5");
    const error =
      currentLanguage === "greek"
        ? "Λυπούμαστε, αλλά δεν δικαιούστε το Στεγαστικό Επίδομα Φοιτητών!"
        : "We are sorry, but you are not eligible for the Student Housing Allowance!";
    errorEnd.className = "govgr-error-summary";
    errorEnd.innerHTML = `${error}<br/><br/>${message}`;
    $(".question-container").html(errorEnd);
    hideFormBtns();
    loadFaqs();
  }

  // Ξεκίνημα ερωτηματολογίου
  $("#startBtn").click(function () {
    $("#intro").html("");
    $("#languageBtn").hide();
    $("#questions-btns").show();
    sessionStorage.clear();

    // βρίσκουμε την q1 στη γλώσσα που είναι ενεργή εκείνη τη στιγμή
    currentQuestion = findQuestionIndexById("q1");

    if (currentQuestion !== -1) {
      loadQuestion(currentQuestion, true);
    } else {
      $(".question-container").html("Error: First question (q1) not found in JSON data.");
      hideFormBtns();
    }
  });

  function grantImmediately() {
    const resultWrapper = document.createElement("div");
    const titleText = currentLanguage === "greek"
      ? "Είστε δικαιούχος!"
      : "You are eligible!";
    resultWrapper.innerHTML = `<h1 class='answer'>${titleText}</h1>`;
    resultWrapper.setAttribute("id", "resultWrapper");

    // Παίρνουμε το end_success από ΤΗΝ ΤΡΕΧΟΥΣΑ ΓΛΩΣΣΑ
    var currentQArray = currentLanguage === "greek" ? all_questions : all_questions_en;
    const successQ = currentQArray.find(q => q.id === "end_success");
    const successText = successQ ? successQ.text : "";
    resultWrapper.innerHTML += `<p class='govgr-body'>${successText}</p>`;

    $(".question-container").html(resultWrapper);

    // Λίστα δικαιολογητικών
    const evidenceListElement = document.createElement("ol");
    evidenceListElement.setAttribute("id", "evidences");

    const descText = currentLanguage === "greek"
      ? "Τα δικαιολογητικά που πρέπει να προσκομίσετε για το Στεγαστικό Επίδομα είναι τα εξής (εφόσον σας ζητηθούν ή δεν διασταυρωθούν αυτεπάγγελτα):"
      : "The documents required for the Student Housing Allowance are (if requested or not cross-checked automatically):";
    $(".question-container").append(`<br /><br /><h5 class='answer'>${descText}</h5><br />`);
    $(".question-container").append(evidenceListElement);

    const requiredEvidences = new Set();

    // q11: κατοικία στο εξωτερικό → ev1
    const q11Index = findQuestionIndexById("q11");
    const q11Answer = sessionStorage.getItem("answer_" + q11Index);
    if (q11Answer === "1") {
      requiredEvidences.add("1");
    }

    // q13: Πιστοποιητικό Οικογενειακής Κατάστασης → ev2
    const q13Index = findQuestionIndexById("q13");
    const q13Answer = sessionStorage.getItem("answer_" + q13Index);
    if (q13Answer === "1") {
      requiredEvidences.add("2");
    }

    requiredEvidences.forEach(id => getEvidencesById(id));

    hideFormBtns();
    loadFaqs();
  }

  function submitForm() {
    grantImmediately();
    hideFormBtns();
  }

  // NEXT
  $("#nextQuestion").off("click").on("click", function (e) {
    e.preventDefault();

    // Έλεγχος αν έχει επιλεγεί απάντηση
    if ($("input.govgr-radios__input[name='question-option']:checked").length === 0) {
      loadQuestion(currentQuestion, false);
      const err = document.querySelector(".govgr-field__error .govgr-error-message");
      if (err) err.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const checkedRadio = $("input.govgr-radios__input[name='question-option']:checked");
    selectedRadioButtonIndex = Number(checkedRadio.data("index"));

    var currentQArray = currentLanguage === "greek" ? all_questions : all_questions_en;
    const currentQ = currentQArray[currentQuestion];
    const selectedA = currentQ.possible_answers[selectedRadioButtonIndex];

    const choice = String(selectedRadioButtonIndex + 1);
    sessionStorage.setItem("answer_" + currentQuestion, choice);

    const nextId = selectedA.next_step;

    if (nextId.startsWith("end_rejection")) {
      const rejectionQ = currentQArray.find(q => q.id === nextId);
      if (rejectionQ) {
        skipToEnd(rejectionQ.text);
      } else {
        skipToEnd(currentLanguage === "greek"
          ? "Η αίτηση απορρίφθηκε λόγω άγνωστου κριτηρίου."
          : "Application rejected due to unknown criteria.");
      }
      return;
    }

    if (nextId === "end_success") {
      grantImmediately();
      return;
    }

    if (nextId.startsWith("q")) {
      const nextQuestionIndex = findQuestionIndexById(nextId);

      if (nextQuestionIndex === -1) {
        console.error("Next question ID not found: " + nextId);
        return;
      }

      currentQuestion = nextQuestionIndex;
      selectedRadioButtonIndex = -1;
      loadQuestion(currentQuestion, true);
      return;
    }

    console.error("Invalid next_step or fallthrough in JSON flow:", nextId);
  });

  // BACK (απλό previous index – χωρίς ιστορικό διακλαδώσεων)
  $("#backButton").click(function () {
    if (currentQuestion > 0) {
      currentQuestion--;
      loadQuestion(currentQuestion, true);
    }
  });

  // Language button: χρησιμοποιούμε το global toggleLanguage() από το άλλο JS
  $("#languageBtn").click(function () {
    if (typeof toggleLanguage === "function") {
      toggleLanguage();
    }
    loadFaqs();
    if (currentQuestion >= 0 && currentQuestion < totalQuestions) {
      loadQuestion(currentQuestion, true);
    }
  });

  // Στην αρχική κρύβουμε Next/Back
  $("#questions-btns").hide();

  // Φόρτωση δεδομένων στο παρασκήνιο
  getQuestions().then(() => {
    getEvidences().then(() => {
      getFaq().then(() => {
        loadFaqs();
        $("#faqContainer").show();
      });
    });
  });
});
