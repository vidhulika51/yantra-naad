// =====================================================================
// Yantra Naad - script.js
// One JavaScript file for every page (Modules 6 and 7).
// Each part first checks that its elements are on the current page,
// because not every page has every part.
// =====================================================================


// ---------- 1. Menu drawer (opens from the Menu button) ----------

const menuBtn = document.getElementById("menuBtn");
const drawer = document.getElementById("drawer");
const shade = document.getElementById("shade");
const closeBtn = document.getElementById("closeMenu");
const pageBody = document.querySelector("body");

function openMenu() {
    drawer.classList.add("open");
    shade.classList.add("open");
    pageBody.classList.add("lock");          // stops the page behind from scrolling
    menuBtn.setAttribute("aria-expanded", "true");
}

function closeMenu() {
    drawer.classList.remove("open");
    shade.classList.remove("open");
    pageBody.classList.remove("lock");
    menuBtn.setAttribute("aria-expanded", "false");
}

menuBtn.addEventListener("click", openMenu);
closeBtn.addEventListener("click", closeMenu);
shade.addEventListener("click", closeMenu);

// a click on any link inside the menu also closes it
drawer.addEventListener("click", function (e) {
    const link = e.target.getAttribute("href") !== null || e.target.parentElement.getAttribute("href") !== null;
    if (link) {
        closeMenu();
    }
});

// the Escape key closes the menu too
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        closeMenu();
    }
});


// ---------- 2. Home: rings that ripple out of the hero (wow 1) ----------

const rings = document.querySelectorAll(".ring");
let ringIndex = 0;

function startRing() {
    // pick the next ring: 0, 1, 2, 3, 0, 1 ... (modular arithmetic)
    const ring = rings[ringIndex % rings.length];
    ring.classList.remove("grow");           // jump back to the centre
    setTimeout(function () {
        ring.classList.add("grow");          // then grow outwards (the CSS transition does the motion)
    }, 60);
    ringIndex++;
}

if (rings.length > 0) {
    startRing();
    setInterval(startRing, 1750);
}


// ---------- 3. Sliders: "What we offer" (wow 2) and the session photos ----------

function setupSlider(sliderId, numberId, fillId, prevId, nextId) {
    const slider = document.getElementById(sliderId);
    if (slider === null) {
        return;
    }
    const slides = slider.children;
    const number = document.getElementById(numberId);
    const fill = document.getElementById(fillId);
    let current = 0;

    function show(index) {
        slides[current].classList.remove("active");
        fill.classList.remove(`fill-${current + 1}`);
        current = index;
        slides[current].classList.add("active");
        fill.classList.add(`fill-${current + 1}`);   // the gold line grows to show progress
        number.textContent = `0${current + 1}`;
    }

    document.getElementById(nextId).addEventListener("click", function () {
        show((current + 1) % slides.length);                    // after the last one, go back to the first
    });
    document.getElementById(prevId).addEventListener("click", function () {
        show((current - 1 + slides.length) % slides.length);    // before the first one, go to the last
    });
}

setupSlider("offerSlider", "offerNow", "offerFill", "offerPrev", "offerNext");
setupSlider("momentSlider", "momentNow", "momentFill", "momentPrev", "momentNext");


// ---------- 4. Home: quiz and the "sound prescription" ticket (wow 3) ----------

const sessions = {
    sb: {
        name: "Sound Bath + Guided Meditation",
        id: "sound-bath",
        kind: "Group, up to 25 · Personalized one-to-one",
        text: "A gentle first step, and the easiest way to discover sound."
    },
    be: {
        name: "Brain Entrainment",
        id: "brain-entrainment",
        kind: "One-to-one",
        text: "A personal session, planned around you, for the days your thoughts will not slow down."
    },
    cd: {
        name: "Cellular Detox",
        id: "cellular-detox",
        kind: "One-to-one only",
        text: "A personal session for when you want to go further than simply unwinding."
    },
    sc: {
        name: "Space Cleansing",
        id: "space-cleansing",
        kind: "At your home",
        text: "For when the place you live or work needs a fresh start."
    }
};

const quizBox = document.getElementById("quizBox");

if (quizBox !== null) {
    const steps = quizBox.querySelectorAll(".qstep");
    const quizFill = document.getElementById("quizFill");
    const backBtn = document.getElementById("qback");
    const ticketWrap = document.getElementById("ticketWrap");
    const answers = [];
    let step = 0;

    function showStep(n) {
        for (const s of steps) {
            s.classList.remove("active");
        }
        if (n < steps.length) {
            steps[n].classList.add("active");
        }
        quizFill.classList.remove("step-1", "step-2", "step-3");
        if (n > 0) {
            quizFill.classList.add(`step-${n}`);
            backBtn.classList.add("show");
        } else {
            backBtn.classList.remove("show");
        }
        step = n;
    }

    // give points to each session, based on the three answers
    function suggest() {
        const need = answers[0];
        const how = answers[1];
        const before = answers[2];
        const score = { sb: 0, be: 0, cd: 0, sc: 0 };
        score[need] += 3;
        if (how === "group") {
            score.sb += 1;
            score.sc += 1;
        } else if (how === "one") {
            score.be += 1;
            score.cd += 1;
            score.sb += 0.5;
        }
        if (before === "new") {
            score.sb += 1;
        } else if (before === "tried") {
            score.be += 0.5;
            score.cd += 0.5;
        }
        let pick = need;                     // the main need wins a tie
        for (const key in score) {
            if (score[key] > score[pick]) {
                pick = key;
            }
        }
        let note = "";
        if (how === "group" && (pick === "be" || pick === "cd")) {
            note = `${sessions[pick].name} is one-to-one. If you would like a group, Sound Bath + Guided Meditation takes up to 25 people.`;
        } else if (before === "new" && pick !== "sb") {
            note = "As this is your first time, Sound Bath + Guided Meditation is also a gentle place to start.";
        }
        return { pick: pick, note: note };
    }

    // the words on the button the visitor chose, e.g. "Stillness"
    function answerWords(stepNumber, value) {
        for (const option of steps[stepNumber].querySelectorAll(".qopt")) {
            if (option.getAttribute("data-v") === value) {
                return option.querySelector(".qopt-title").textContent;
            }
        }
        return "";
    }

    function showTicket() {
        const result = suggest();
        const s = sessions[result.pick];
        const ticketNumber = Math.floor(Math.random() * 9000) + 1000;

        let next = "Choose a date that suits you when you send the enquiry.";
        if (result.pick === "sb" && answers[1] !== "one") {
            next = 'Next group session: <a href="sessions.html#upcoming">Sun 20 Dec, 12:30 pm · Moti Nagar</a>';
        }
        let note = "";
        if (result.note !== "") {
            note = `<p class="tk-note">${result.note}</p>`;
        }

        // the ticket is built only from the fixed text above, never from typed input
        ticketWrap.innerHTML = `
            <div class="ticket">
                <div class="tk-top"><p>Your sound prescription</p><p>No. ${ticketNumber}</p></div>
                <div class="tk-body">
                    <p class="qcount">We suggest</p>
                    <h3>${s.name}</h3>
                    <p class="kind">${s.kind}</p>
                    <p>${s.text}</p>
                    <div class="tk-answers">
                        <div><p class="tk-label">You need</p><p class="tk-value">${answerWords(0, answers[0])}</p></div>
                        <div><p class="tk-label">Joining</p><p class="tk-value">${answerWords(1, answers[1])}</p></div>
                        <div><p class="tk-label">Before</p><p class="tk-value">${answerWords(2, answers[2])}</p></div>
                    </div>
                    ${note}
                </div>
                <div class="tk-tear"><span class="notch left"></span><span class="notch right"></span></div>
                <div class="tk-foot">
                    <p class="tk-next">${next}</p>
                    <div class="tk-buttons">
                        <a class="btn" href="contact.html#book">Enquire now</a>
                        <a class="btn o" href="sessions.html#${s.id}">Know more</a>
                    </div>
                </div>
            </div>`;

        showStep(steps.length);              // hide the questions
        quizFill.classList.add("step-3");
        setTimeout(function () {
            ticketWrap.classList.add("open"); // the ticket slides open
        }, 50);
    }

    for (const option of quizBox.querySelectorAll(".qopt")) {
        option.addEventListener("click", function () {
            answers[step] = option.getAttribute("data-v");
            if (step < steps.length - 1) {
                showStep(step + 1);
            } else {
                showTicket();
            }
        });
    }

    backBtn.addEventListener("click", function () {
        if (ticketWrap.classList.contains("open")) {
            ticketWrap.classList.remove("open");
            ticketWrap.innerHTML = "";
            showStep(steps.length - 1);
        } else if (step > 0) {
            showStep(step - 1);
        }
    });
}


// ---------- 5. Home: one-minute breathing pause ----------

const pauseBtn = document.getElementById("bstart");

if (pauseBtn !== null) {
    const circle = document.getElementById("bcircle");
    const phase = document.getElementById("bphase");
    const timeText = document.getElementById("btime");
    const chimeBox = document.getElementById("bchime");
    const chime = document.getElementById("chimeSound");
    let secondsLeft = 60;
    let clock = null;
    let breathTimer = null;
    let running = false;

    function breatheIn() {
        circle.classList.add("grow");        // grows for 4 seconds
        phase.textContent = "Breathe in";
        breathTimer = setTimeout(breatheOut, 4000);
    }

    function breatheOut() {
        circle.classList.remove("grow");     // shrinks for 6 seconds
        phase.textContent = "Breathe out";
        breathTimer = setTimeout(breatheIn, 6000);
    }

    function showTime() {
        const minutes = Math.floor(secondsLeft / 60);
        let seconds = secondsLeft % 60;
        if (seconds < 10) {
            seconds = "0" + seconds;
        }
        timeText.textContent = `${minutes}:${seconds}`;
    }

    function stopPause(finished) {
        clearInterval(clock);
        clearTimeout(breathTimer);
        running = false;
        circle.classList.remove("grow");
        pauseBtn.textContent = "Begin the pause";
        secondsLeft = 60;
        showTime();
        if (finished) {
            phase.textContent = "Well done";
            if (chimeBox.checked) {
                chime.play();
            }
        } else {
            phase.textContent = "Ready when you are";
        }
    }

    pauseBtn.addEventListener("click", function () {
        if (running) {
            stopPause(false);
            return;
        }
        running = true;
        pauseBtn.textContent = "Stop";
        breatheIn();
        clock = setInterval(function () {
            secondsLeft--;
            showTime();
            if (secondsLeft === 0) {
                stopPause(true);
            }
        }, 1000);
    });
}


// ---------- 6. Sessions: filter (All / Group / One-to-one) ----------

const filterButtons = document.querySelectorAll(".filter");

for (const button of filterButtons) {
    button.addEventListener("click", function () {
        const choice = button.getAttribute("data-filter");
        for (const b of filterButtons) {
            b.classList.remove("active");
        }
        button.classList.add("active");

        for (const session of document.querySelectorAll(".detail")) {
            const types = session.getAttribute("data-type");    // for example "group one"
            if (choice === "all" || types.indexOf(choice) !== -1) {
                session.classList.remove("hide");
            } else {
                session.classList.add("hide");
            }
        }
    });
}


// ---------- 7. Sessions: tabs (Who is it for? / What happens? / Format) ----------

for (const tabList of document.querySelectorAll(".tabs")) {
    const tabs = tabList.querySelectorAll(".tab");
    for (const tab of tabs) {
        tab.addEventListener("click", function () {
            for (const t of tabs) {
                t.classList.remove("active");
                t.setAttribute("aria-selected", "false");
                document.getElementById(t.getAttribute("aria-controls")).classList.remove("active");
            }
            tab.classList.add("active");
            tab.setAttribute("aria-selected", "true");
            document.getElementById(tab.getAttribute("aria-controls")).classList.add("active");
        });
    }
}


// ---------- 8. Sessions: tap an instrument to hear it ----------

const instrumentButtons = document.querySelectorAll(".ibtn");
let soundTimer = null;

function resetInstruments() {
    for (const audio of document.querySelectorAll(".inst audio")) {
        audio.pause();
        audio.currentTime = 0;
    }
    for (const card of document.querySelectorAll(".inst")) {
        card.classList.remove("playing");
        card.querySelector(".ihint").textContent = "Tap to hear";
    }
}

for (const button of instrumentButtons) {
    button.addEventListener("click", function () {
        const card = button.parentElement;
        const sound = document.getElementById("sound-" + button.getAttribute("data-sound"));
        resetInstruments();                  // only one instrument plays at a time
        clearTimeout(soundTimer);
        sound.play();
        card.classList.add("playing");       // a gold ring opens around the button
        card.querySelector(".ihint").textContent = "Playing";
        soundTimer = setTimeout(function () {
            card.classList.remove("playing");
            card.querySelector(".ihint").textContent = "Tap to hear";
        }, 5000);
    });
}


// ---------- 9. Contact: frequently asked questions ----------

for (const question of document.querySelectorAll(".faq-q")) {
    question.addEventListener("click", function () {
        const item = question.parentElement.parentElement;   // button -> h3 -> .faq-item
        const sign = question.querySelector(".faq-sign");
        item.classList.toggle("open");
        if (item.classList.contains("open")) {
            question.setAttribute("aria-expanded", "true");
            sign.textContent = "−";
        } else {
            question.setAttribute("aria-expanded", "false");
            sign.textContent = "+";
        }
    });
}


// ---------- 10. Contact: enquiry form ----------
// The form's action is the WhatsApp link. Just before it is sent, this code
// writes all the answers into one message box (named "text"), so WhatsApp
// opens with the message ready. The browser checks the "required" fields first.

const enquiryForm = document.getElementById("enquiry");

if (enquiryForm !== null) {
    enquiryForm.addEventListener("submit", function () {
        const name = document.getElementById("nameInput").value.trim();
        const date = document.getElementById("dateInput").value.trim();
        const area = document.getElementById("areaInput").value.trim();
        const note = document.getElementById("noteInput").value.trim();
        let people = document.getElementById("peopleInput").value.trim();
        if (people === "") {
            people = "1";
        }

        let chosen = "";
        for (const box of document.querySelectorAll(".session-check")) {
            if (box.checked) {
                if (chosen !== "") {
                    chosen += ", ";
                }
                chosen += box.getAttribute("value");
            }
        }
        if (chosen === "") {
            chosen = "Not sure yet, please suggest one";
        }

        let message = `Namaste Yantra Naad, I am ${name}. Session: ${chosen}. People: ${people}.`;
        if (date !== "") {
            message += ` Preferred date: ${date}.`;
        }
        if (area !== "") {
            message += ` Area: ${area}.`;
        }
        if (note !== "") {
            message += ` Note: ${note}`;
        }
        document.getElementById("waMessage").value = message;
    });
}
