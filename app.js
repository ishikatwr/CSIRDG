const landingScreen = document.getElementById("landingScreen");
const testScreen = document.getElementById("testScreen");
const reportScreen = document.getElementById("reportScreen");
const adminScreen = document.getElementById("adminScreen");
const adminPaymentList = document.getElementById("adminPaymentList");
const adminPaymentMessage = document.getElementById("adminPaymentMessage");

const accountButton = document.getElementById("accountButton");
const adminNavButton = document.getElementById("adminNavButton");
const ADMIN_EMAIL = "ending2030@gmail.com";

const paymentScreen = document.getElementById("paymentScreen");
const paymentForm = document.getElementById("paymentForm");
const paymentMessage = document.getElementById("paymentMessage");
const backFromPayment = document.getElementById("backFromPayment");

const startButton = document.getElementById("startButton");
const startDeepButton = document.getElementById("startDeepButton");
const upsellDeepButton = document.getElementById("upsellDeepButton");
const deepUpsell = document.getElementById("deepUpsell");
const authScreen = document.getElementById("authScreen");
const closeAuth = document.getElementById("closeAuth");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authDescription = document.getElementById("authDescription");
const authMessage = document.getElementById("authMessage");
const toggleAuth = document.getElementById("toggleAuth");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const partBadge = document.getElementById("partBadge");
const timerText = document.getElementById("timerText");
const questionCode = document.getElementById("questionCode");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");
const confidenceSelect = document.getElementById("confidenceSelect");
const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const submitButton = document.getElementById("submitButton");
const testMessage = document.getElementById("testMessage");

const reportScore = document.getElementById("reportScore");
const reportAccuracy = document.getElementById("reportAccuracy");
const reportAttempted = document.getElementById("reportAttempted");
const reportTime = document.getElementById("reportTime");
const reportSummary = document.getElementById("reportSummary");
const weakUnits = document.getElementById("weakUnits");
const weakSubtopics = document.getElementById("weakSubtopics");
const studyPlanContent = document.getElementById("studyPlanContent");
const reportSpeed = document.getElementById("reportSpeed");
const misconceptionBox = document.getElementById("misconceptionBox");
const strengthsBox = document.getElementById("strengthsBox");
const restartButton = document.getElementById("restartButton");

let isSignInMode = false;
let state = null;
let timerInterval = null;
let questionStartedAt = null;
let isSaving = false;
let isSubmitting = false;

const STORAGE_KEY_PREFIX = "csirDiagnosticAttempt:";
let requestedTestSlug = "free-diagnostic-25";
let pendingPaymentAfterAuth = false;

function storageKeyFor(testSlug) {
    return `${STORAGE_KEY_PREFIX}${testSlug}`;
}

function showScreen(screen) {
    [landingScreen, testScreen, reportScreen, paymentScreen, adminScreen].filter(Boolean).forEach((el) => {
        el.classList.add("hidden");
    });

    screen.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showAuth() {
    authMessage.textContent = "";
    authScreen.classList.remove("hidden");
}

function closeAuthModal() {
    authScreen.classList.add("hidden");
}

function setAuthMode(signIn) {
    isSignInMode = signIn;
    authMessage.textContent = "";
    document.getElementById("forgotPasswordButton")?.classList.toggle("hidden", !signIn);

    if (signIn) {
        authTitle.textContent = "Welcome back";
        authDescription.textContent = "Sign in to continue your diagnostic.";
        document.querySelector(".auth-submit").textContent = "Sign In";
        toggleAuth.textContent = "Don't have an account? Create one";
    } else {
        authTitle.textContent = "Create your account";
        authDescription.textContent = "Create an account to save your diagnostic report.";
        document.querySelector(".auth-submit").textContent = "Create Account";
        toggleAuth.textContent = "Already have an account? Sign in";
    }
}

function saveLocalState() {
    if (!state) return;

    const safeState = {
        attemptId: state.attemptId,
        questions: state.questions,
        answers: state.answers,
        currentIndex: state.currentIndex,
        startedAt: state.startedAt
    };

    safeState.testSlug = state.testSlug || "free-diagnostic-25";
    sessionStorage.setItem(storageKeyFor(safeState.testSlug), JSON.stringify(safeState));
}

function loadLocalState(testSlug) {
    try {
        const raw = sessionStorage.getItem(storageKeyFor(testSlug));
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        console.error("Could not restore diagnostic state:", error);
        return null;
    }
}

function clearLocalState(testSlug) {
    if (testSlug) {
        sessionStorage.removeItem(storageKeyFor(testSlug));
        return;
    }
    sessionStorage.removeItem(storageKeyFor("free-diagnostic-25"));
    sessionStorage.removeItem(storageKeyFor("deep-diagnostic-150"));
}

function formatSeconds(seconds) {
    const safe = Math.max(0, Math.floor(Number(seconds) || 0));
    const minutes = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function startTimer() {
    stopTimer();
    questionStartedAt = Date.now();

    timerInterval = setInterval(() => {
        if (!state || questionStartedAt === null) return;
        const elapsed = Math.floor((Date.now() - questionStartedAt) / 1000);
        timerText.textContent = formatSeconds(elapsed);
    }, 250);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function getCurrentQuestion() {
    return state?.questions?.[state.currentIndex] ?? null;
}

function getCurrentAnswer() {
    const question = getCurrentQuestion();
    if (!question) return null;
    return state.answers[question.id] ?? null;
}

function renderQuestion() {
    const question = getCurrentQuestion();

    if (!question) {
        console.error("No current question.");
        return;
    }

    const total = state.questions.length;
    const number = state.currentIndex + 1;
    const answer = getCurrentAnswer();

    progressText.textContent = `Question ${number} of ${total}`;
    progressFill.style.width = `${(number / total) * 100}%`;
    partBadge.textContent = `Part ${question.part}`;
    questionCode.textContent = question.question_code || `Q${number}`;
    questionText.textContent = question.question_text || "";

    optionsContainer.innerHTML = "";

    (question.options || []).forEach((option) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option-button";
        button.dataset.option = option.key;

        const key = document.createElement("span");
        key.className = "option-key";
        key.textContent = option.key;

        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = option.text;

        button.append(key, text);

        if (answer?.selected_option === option.key) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => selectOption(option.key));
        optionsContainer.appendChild(button);
    });

    confidenceSelect.value = answer?.confidence ? String(answer.confidence) : "";
    previousButton.disabled = state.currentIndex === 0;

    const isLast = state.currentIndex === total - 1;
    nextButton.classList.toggle("hidden", isLast);
    submitButton.classList.toggle("hidden", !isLast);

    testMessage.textContent = "";
    startTimer();
}

function selectOption(optionKey) {
    const question = getCurrentQuestion();
    if (!question || isSaving || isSubmitting) return;

    const existing = state.answers[question.id] || {};
    state.answers[question.id] = {
        ...existing,
        selected_option: optionKey
    };

    // Update selection without re-rendering; re-rendering resets the timer.
    optionsContainer.querySelectorAll(".option-button").forEach((button) => {
        button.classList.toggle("selected", button.dataset.option === optionKey);
    });
    saveLocalState();
}

function getTimeTakenForCurrentQuestion() {
    if (questionStartedAt === null) return 0;
    return Math.max(0, Math.round((Date.now() - questionStartedAt) / 1000));
}

async function getSession() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error("Session error:", error);
        return null;
    }

    return data.session;
}



async function updateAccountButton() {
    const session = await getSession();

    if (!accountButton) return;

    if (session?.user?.email) {
        accountButton.textContent = `${session.user.email} · Log out`;
        accountButton.title = "Currently signed in";
    } else {
        accountButton.textContent = "Log in / Sign up";
        accountButton.title = "Sign in or create an account";
    }
}

if (accountButton) {
    accountButton.addEventListener("click", async () => {
        const session = await getSession();

        if (session) {
            if (!confirm(`Log out from ${session.user.email}?`)) return;
            const { error } = await supabaseClient.auth.signOut();
            if (error) {
                alert(error.message);
                return;
            }
            state = null;
            stopTimer();
            clearLocalState();
            showScreen(landingScreen);
            await updateAccountButton();
        } else {
            setAuthMode(true);
            showAuth();
        }
    });
}

async function refreshAccountUI() {
    const session = await getSession();
    await updateAccountButton();
    if (adminNavButton) {
        adminNavButton.classList.toggle(
            "hidden",
            !session?.user?.email ||
            session.user.email.toLowerCase() !== ADMIN_EMAIL
        );
    }
}

supabaseClient.auth.onAuthStateChange(() => {
    // Defer to avoid running Supabase calls inside its auth callback lock.
    setTimeout(() => {
        refreshAccountUI();
        refreshDeepAccess();
    }, 0);
});

async function callEdgeFunction(functionName, body, session) {
    const response = await fetch(
        `${SUPABASE_URL}/functions/v1/${functionName}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${session.access_token}`
            },
            body: JSON.stringify(body)
        }
    );

    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch {
        data = { raw_response: text };
    }

    if (!response.ok) {
        const message = data?.error || data?.message || `Request failed (${response.status})`;
        throw new Error(message);
    }

    return data;
}

async function beginDiagnostic(testSlug = "free-diagnostic-25") {
    requestedTestSlug = testSlug;
    const expectedCount = testSlug === "deep-diagnostic-150" ? 150 : 25;

    // Require an authenticated account before restoring or starting an attempt.
    const session = await getSession();
    if (!session) {
        setAuthMode(false);
        showAuth();
        return;
    }

    const existing = loadLocalState(testSlug);
    if (existing?.attemptId && Array.isArray(existing.questions) &&
        existing.questions.length === expectedCount) {
        state = existing;
        showScreen(testScreen);
        renderQuestion();
        return;
    }

    const activeButton = testSlug === "deep-diagnostic-150" ? startDeepButton : startButton;
    if (activeButton) {
        activeButton.disabled = true;
        activeButton.textContent = "Starting diagnostic…";
    }

    try {
        console.log(`Starting diagnostic: ${testSlug}`);

        const data = await callEdgeFunction(
            "start-attempt",
            { test_slug: testSlug },
            session
        );

        const questions = Array.isArray(data.questions) ? data.questions : [];
        const attemptId = data?.attempt?.id;

        if (!attemptId || questions.length !== expectedCount) {
            console.error("Unexpected start-attempt response:", data);
            throw new Error(`The diagnostic could not load all ${expectedCount} questions.`);
        }

        state = {
            attemptId,
            testSlug,
            questions,
            answers: {},
            currentIndex: 0,
            startedAt: data?.attempt?.started_at || new Date().toISOString()
        };

        saveLocalState();
        showScreen(testScreen);
        renderQuestion();

        console.log("Diagnostic ready:", {
            attemptId,
            testSlug,
            questionCount: questions.length
        });
    } catch (error) {
        console.error("Could not start diagnostic:", error);
        alert(error.message || "Could not start the diagnostic.");
    } finally {
        if (activeButton) {
            activeButton.disabled = false;
            activeButton.textContent = testSlug === "deep-diagnostic-150"
                ? "Start Deep Diagnostic · 150 Questions →"
                : "Start Free Diagnostic · 25 Questions →";
        }
    }
}

async function saveCurrentAnswer() {
    const question = getCurrentQuestion();
    if (!question) return true;

    const answer = getCurrentAnswer();

    if (!answer?.selected_option) {
        testMessage.textContent = "Please select an answer before continuing.";
        return false;
    }


    if (answer.confidence == null) {
    testMessage.textContent =
        "Please select your confidence level before continuing.";
    return false;
}


    const session = await getSession();

    if (!session) {
        testMessage.textContent = "Your session has expired. Please sign in again.";
        showAuth();
        return false;
    }

    isSaving = true;
    nextButton.disabled = true;
    submitButton.disabled = true;
    testMessage.textContent = "Saving answer…";

    const timeTakenThisVisit = getTimeTakenForCurrentQuestion();
    const previousTime = Number(answer.time_taken_seconds) || 0;
    const timeTaken = previousTime + timeTakenThisVisit;

    const payload = {
        attempt_id: state.attemptId,
        question_id: question.id,
        selected_option: answer.selected_option,
        time_taken_seconds: timeTaken,
        confidence: answer.confidence ? Number(answer.confidence) : null
    };

    try {
        const data = await callEdgeFunction("save-answer", payload, session);

        state.answers[question.id] = {
            ...answer,
            time_taken_seconds: data?.time_taken_seconds ?? timeTaken,
            saved: true
        };

        saveLocalState();
        testMessage.textContent = "";
        return true;
    } catch (error) {
        console.error("Could not save answer:", error);
        testMessage.textContent = error.message || "Could not save your answer. Please try again.";
        return false;
    } finally {
        isSaving = false;
        nextButton.disabled = false;
        submitButton.disabled = false;
    }
}

async function goNext() {
    if (isSaving || isSubmitting) return;

    const saved = await saveCurrentAnswer();
    if (!saved) return;

    if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex += 1;
        saveLocalState();
        renderQuestion();
    }
}

async function goPrevious() {
    if (isSaving || isSubmitting) return;

    const currentQuestion = getCurrentQuestion();
    if (currentQuestion && getCurrentAnswer()?.selected_option) {
        const saved = await saveCurrentAnswer();
        if (!saved) return;
    }

    if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        saveLocalState();
        renderQuestion();
    }
}

async function submitDiagnostic() {
    if (isSubmitting) return;

    const question = getCurrentQuestion();
    if (!question) return;

    const saved = await saveCurrentAnswer();
    if (!saved) return;

    const confirmed = window.confirm(
        "Submit your diagnostic now? You will not be able to change your answers after submission."
    );

    if (!confirmed) return;

    const session = await getSession();

    if (!session) {
        testMessage.textContent = "Your session has expired. Please sign in again.";
        showAuth();
        return;
    }

    isSubmitting = true;
    submitButton.disabled = true;
    previousButton.disabled = true;
    nextButton.disabled = true;
    testMessage.textContent = "Submitting and generating your diagnostic report…";
    stopTimer();

    try {
        const data = await callEdgeFunction(
            "submit-attempt",
            { attempt_id: state.attemptId },
            session
        );

        console.log("Diagnostic report:", data);

        if (!data?.result) {
            throw new Error("The diagnostic was submitted, but no report was returned.");
        }

        const completedTestSlug = state?.testSlug || "free-diagnostic-25";
        if (completedTestSlug === "deep-diagnostic-150" && state?.attemptId) {
            // Keep only the attempt ID so the saved report can be reopened after login
            // in this browser. No answers or question keys are stored here.
            localStorage.setItem("csirdg:completedDeepAttemptId", state.attemptId);
        }
        clearLocalState(completedTestSlug);
        state = { testSlug: completedTestSlug };
        renderReport(data, completedTestSlug);
    } catch (error) {
        console.error("Could not submit diagnostic:", error);
        testMessage.textContent = error.message || "Could not submit the diagnostic.";
        submitButton.disabled = false;
        previousButton.disabled = false;
        nextButton.disabled = false;
        startTimer();
    } finally {
        isSubmitting = false;
    }
}

function percentage(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "0%";
    return `${Math.round(n * 100)}%`;
}

function formatReportTime(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;

    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
}

function createReportRow(label, value) {
    const row = document.createElement("div");
    row.className = "report-row";

    const left = document.createElement("span");
    left.textContent = label;

    const right = document.createElement("strong");
    right.textContent = value;

    row.append(left, right);
    return row;
}

function renderList(container, items, emptyText) {
    container.innerHTML = "";

    if (!items || !items.length) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = emptyText;
        container.appendChild(empty);
        return;
    }

    items.forEach((item) => {
        const row = document.createElement("div");
        row.className = "diagnostic-item";

        const name = document.createElement("div");
        name.className = "diagnostic-item-name";
        name.textContent = item.unit || item.subtopic || item.area || "Area";

        const detail = document.createElement("div");
        detail.className = "diagnostic-item-detail";
        detail.textContent = `${item.correct ?? 0}/${item.attempted ?? 0} correct · ${percentage(item.accuracy)}`;

        row.append(name, detail);
        container.appendChild(row);
    });
}

function renderStudyPlan(diagnosis) {
    studyPlanContent.innerHTML = "";

    const subtopics = diagnosis.top_weak_subtopics || [];
    const units = diagnosis.top_weak_units || [];
    const priorities = subtopics.length ? subtopics : units;

    if (!priorities.length) {
        studyPlanContent.textContent =
            "No clear priority areas were identified from this attempt. Continue with mixed CSIR-NET practice.";
        return;
    }

    const actions = [
        "Revisit the underlying concepts and make a concise summary of the points you missed.",
        "Practise topic-wise CSIR-NET previous-year questions and review every incorrect answer.",
        "Attempt a short timed question set, then note whether the errors were conceptual or calculation-based."
    ];

    priorities.slice(0, 3).forEach((item, index) => {
        const topic = typeof item === "string"
            ? item
            : item.subtopic || item.unit || item.name || item.area || "Priority area";

        const row = document.createElement("div");
        row.className = "study-plan-item";

        const heading = document.createElement("h4");
        heading.textContent = `${index + 1}. ${topic}`;

        const detail = document.createElement("p");
        if (typeof item === "object" && item !== null &&
            item.attempted !== undefined && item.correct !== undefined) {
            detail.textContent =
                `${item.correct}/${item.attempted} correct · ${percentage(item.accuracy)} accuracy`;
        }

        const action = document.createElement("p");
        action.className = "study-plan-action";
        action.textContent = actions[index];

        row.append(heading);
        if (detail.textContent) row.append(detail);
        row.append(action);
        studyPlanContent.appendChild(row);
    });
}

function renderReport(data, testSlug = "free-diagnostic-25") {
    const result = data.result;
    const overall = result.overall || {};
    const diagnosis = result.diagnosis || {};
    const speed = result.speed_accuracy || {};
    const misconception = result.misconception_signals || {};
    renderStudyPlan(diagnosis);

    reportScore.textContent = Number(overall.score ?? 0).toFixed(2);
    reportAccuracy.textContent = percentage(overall.accuracy);
    reportAttempted.textContent =
        `${overall.attempted_questions ?? 0}/${overall.total_questions ?? 0}`;
    reportTime.textContent = formatReportTime(overall.total_time_seconds);

    reportSummary.textContent =
        `You attempted ${overall.attempted_questions ?? 0} of ${overall.total_questions ?? 0} questions and got ${overall.correct_questions ?? 0} correct. This report uses the diagnostic dimensions built into the assessment rather than treating the score alone as the result.`;

    renderList(
        weakUnits,
        diagnosis.top_weak_units,
        "Not enough attempted answers to identify weak units."
    );

    renderList(
        weakSubtopics,
        diagnosis.top_weak_subtopics,
        "Not enough attempted answers to identify weak subtopics."
    );

    reportSpeed.innerHTML = "";
    reportSpeed.append(
        createReportRow("Diagnostic band", String(speed.band || "insufficient_data").replaceAll("_", " ")),
        createReportRow("Average time", formatReportTime(speed.average_time_seconds)),
        createReportRow("Timed answers", String(speed.total_timed_answers ?? 0))
    );

    strengthsBox.innerHTML = "";
    const strengths = diagnosis.strengths || [];

    if (strengths.length) {
        strengths.forEach((item) => {
            strengthsBox.appendChild(
                createReportRow(item.area, percentage(item.accuracy))
            );
        });
    } else {
        strengthsBox.innerHTML = `<p class="muted">Not enough attempted answers to identify strengths.</p>`;
    }

    misconceptionBox.innerHTML = "";

    const highConfidenceWrong = Number(misconception.high_confidence_wrong || 0);
    const note = document.createElement("p");
    note.textContent =
        highConfidenceWrong > 0
            ? `${highConfidenceWrong} high-confidence wrong answer(s) were detected. These are candidates for misconception review; they are not proof of a specific misconception.`
            : "No high-confidence wrong answers were recorded.";
    misconceptionBox.appendChild(note);

    const trapEntries = Object.entries(misconception.wrong_by_trap_type || {});

    if (trapEntries.length) {
        const heading = document.createElement("h4");
        heading.textContent = "Wrong answers by trap type";
        misconceptionBox.appendChild(heading);

        trapEntries
            .sort((a, b) => Number(b[1]) - Number(a[1]))
            .slice(0, 5)
            .forEach(([trap, count]) => {
                misconceptionBox.appendChild(
                    createReportRow(trap.replaceAll("_", " "), String(count))
                );
            });
    }

    if (deepUpsell) {
        deepUpsell.classList.toggle("hidden", testSlug !== "free-diagnostic-25");
    }
    showScreen(reportScreen);
}

startButton.addEventListener("click", async () => {
    await beginDiagnostic("free-diagnostic-25");
});

async function openPaymentScreen() {
    requestedTestSlug = "deep-diagnostic-150";
    const session = await getSession();
    if (!session) {
        pendingPaymentAfterAuth = true;
        setAuthMode(true);
        showAuth();
        return;
    }
    showScreen(paymentScreen);
    paymentHistoryList.textContent = "Loading payment history...";

    try {

        const { data, error } = await supabaseClient
            .from("payment_requests")
            .select("amount_paise, status, transaction_reference, created_at")
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        paymentHistoryList.innerHTML = "";

        if (!data.length) {
            paymentHistoryList.textContent = "No payment history yet.";
            return;
        }

        data.forEach(item => {
            const entry = document.createElement("div");
            entry.className = "payment-history-item";
            entry.textContent =
                `₹${item.amount_paise / 100} · ${item.status.toUpperCase()} · ${item.transaction_reference} · ${new Date(item.created_at).toLocaleDateString("en-IN")}`;

            paymentHistoryList.appendChild(entry);
        });

    } catch (error) {
        paymentHistoryList.textContent = "Could not load payment history.";
        console.error(error);
    }
}

const DEEP_COMPLETED_ATTEMPT_KEY = "csirdg:completedDeepAttemptId";
let deepAccessStatus = "unknown"; // unknown | locked | active

async function hasActiveDeepEntitlement(session) {
    const now = new Date().toISOString();
    const { data, error } = await supabaseClient
        .from("entitlements")
        .select("id")
        .eq("user_id", session.user.id)
        .eq("test_kind", "deep_diagnostic")
        .eq("status", "active")
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .limit(1);

    if (error) throw error;
    return Array.isArray(data) && data.length > 0;
}

function setDeepButtonForAccess(isActive) {
    deepAccessStatus = isActive ? "active" : "locked";
    const completedAttemptId = localStorage.getItem(DEEP_COMPLETED_ATTEMPT_KEY);

    if (startDeepButton) {
        startDeepButton.textContent = isActive
            ? (completedAttemptId
                ? "View My Deep Diagnostic Results →"
                : "Start Deep Diagnostic · 150 Questions →")
            : "Unlock Deep Diagnostic · ₹49 →";
    }
    if (upsellDeepButton) {
        upsellDeepButton.textContent = isActive
            ? (completedAttemptId
                ? "View My Deep Diagnostic Results →"
                : "Start Deep Diagnostic · 150 Questions →")
            : "Unlock Deep Diagnostic · ₹49 →";
    }
}

async function refreshDeepAccess() {
    const session = await getSession();
    if (!session) {
        setDeepButtonForAccess(false);
        return;
    }

    try {
        const active = await hasActiveDeepEntitlement(session);
        setDeepButtonForAccess(active);
    } catch (error) {
        // Fail closed: keep the payment route if access cannot be verified.
        console.warn("Could not refresh Deep Diagnostic access:", error);
        setDeepButtonForAccess(false);
    }
}

async function openDeepDiagnosticFromLanding() {
    const session = await getSession();
    if (!session) {
        await openPaymentScreen();
        return;
    }

    let active = deepAccessStatus === "active";
    try {
        active = await hasActiveDeepEntitlement(session);
        setDeepButtonForAccess(active);
    } catch (error) {
        console.error("Deep Diagnostic access check failed:", error);
        alert("We couldn't verify your Deep Diagnostic access. Please try again.");
        return;
    }

    if (!active) {
        await openPaymentScreen();
        return;
    }

    const completedAttemptId = localStorage.getItem(DEEP_COMPLETED_ATTEMPT_KEY);
    if (completedAttemptId) {
        const button = startDeepButton || upsellDeepButton;
        if (button) {
            button.disabled = true;
            button.textContent = "Loading your report…";
        }
        try {
            const reportData = await callEdgeFunction(
                "submit-attempt",
                { attempt_id: completedAttemptId },
                session
            );
            if (!reportData?.result) {
                throw new Error("Your saved report could not be loaded.");
            }
            state = { testSlug: "deep-diagnostic-150" };
            renderReport(reportData, "deep-diagnostic-150");
        } catch (error) {
            console.error("Could not restore Deep Diagnostic report:", error);
            alert("We couldn't reopen the saved report. You can contact support for help.");
        } finally {
            setDeepButtonForAccess(true);
            if (button) button.disabled = false;
        }
        return;
    }

    await beginDiagnostic("deep-diagnostic-150");
}

startDeepButton.addEventListener("click", openDeepDiagnosticFromLanding);
upsellDeepButton.addEventListener("click", openDeepDiagnosticFromLanding);

backFromPayment.addEventListener("click", () => {
    showScreen(landingScreen);
});


paymentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const payerName = document.getElementById("payerName").value.trim();
    const transactionReference = document
        .getElementById("transactionReference")
        .value.trim();

    const session = await getSession();

    if (!session) {
        pendingPaymentAfterAuth = true;
        setAuthMode(true);
        showAuth();
        return;
    }

    const submitButton = document.getElementById("submitPaymentButton");

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";
    paymentMessage.textContent = "Please wait...";

    try {
        const data = await callEdgeFunction(
            "create-payment",
            {
                payer_name: payerName,
                transaction_reference: transactionReference
            },
            session
        );

        paymentMessage.textContent =
            "Payment details submitted successfully! Your payment is pending verification. We will unlock the Deep Diagnostic after confirmation.";

        paymentForm.reset();

        console.log("Payment request submitted:", data);

    } catch (error) {
        console.error("Payment submission failed:", error);
        paymentMessage.textContent = error.message;

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Payment Details";
    }
});

const checkPaymentStatusButton = document.getElementById("checkPaymentStatus");
const paymentStatusMessage = document.getElementById("paymentStatusMessage");
const paymentHistoryList = document.getElementById("paymentHistoryList");
const startPaidDiagnosticButton = document.getElementById("startPaidDiagnostic");

checkPaymentStatusButton.addEventListener("click", async () => {
    startPaidDiagnosticButton.classList.add("hidden");
    checkPaymentStatusButton.disabled = true;
    paymentStatusMessage.textContent = "Checking payment status...";

    try {
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData.session;
        if (!session) {
            paymentStatusMessage.textContent =
                "Please sign in to check your payment status.";
            setAuthMode(true);
            showAuth();
            return;
        }

        const { data: history, error: historyError } = await supabaseClient
            .from("payment_requests")
            .select("amount_paise, status, transaction_reference, created_at")
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: false });

        if (historyError) throw historyError;

        paymentHistoryList.innerHTML = "";
        if (!history || history.length === 0) {
            paymentHistoryList.textContent = "No payment history yet.";
        } else {
            history.forEach((item) => {
                const entry = document.createElement("div");
                entry.className = "payment-history-item";
                const date = new Date(item.created_at).toLocaleDateString("en-IN");
                entry.textContent =
                    `₹${item.amount_paise / 100} · ${item.status.toUpperCase()} · ${item.transaction_reference} · ${date}`;
                paymentHistoryList.appendChild(entry);
            });
        }

        const { data, error } = await supabaseClient
            .from("payment_requests")
            .select("status, created_at")
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            paymentStatusMessage.textContent =
                "No payment request found. Please submit your payment details first.";
        } else if (data.status === "pending") {
            paymentStatusMessage.textContent =
                "Your payment is awaiting verification. Please check again later.";
        } else if (data.status === "approved") {
            startPaidDiagnosticButton.classList.remove("hidden");
            paymentStatusMessage.textContent =
                "Payment approved! Your Deep Diagnostic access is now active. You can start the test.";
        } else if (data.status === "rejected") {
            paymentStatusMessage.textContent =
                "Your payment request was rejected. Please contact support.";
        }

    } catch (error) {
        console.error("Payment status error:", error);
        paymentStatusMessage.textContent =
            "Could not check payment status. Please try again.";
    } finally {
        checkPaymentStatusButton.disabled = false;
    }
});

startPaidDiagnosticButton.addEventListener("click", async () => {
    await beginDiagnostic("deep-diagnostic-150");
});

closeAuth.addEventListener("click", closeAuthModal);

authScreen.addEventListener("click", (event) => {
    if (event.target === authScreen) closeAuthModal();
});

toggleAuth.addEventListener("click", () => {
    setAuthMode(!isSignInMode);
});

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    authMessage.textContent = "Please wait…";

    let result;

    if (isSignInMode) {
        result = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });
    } else {
        result = await supabaseClient.auth.signUp({
            email,
            password
        });
    }

    if (result.error) {
        console.error(result.error);
        authMessage.textContent = result.error.message;
        return;
    }

    if (!result.data.session) {
        authMessage.textContent =
            "Account created, but no active session was returned. Check the email-confirmation setting in Supabase.";
        return;
    }

    console.log("Authentication successful.");
    console.log("Authenticated user:", result.data.user);

    closeAuthModal();
    await refreshAccountUI();

if (pendingPaymentAfterAuth) {
    pendingPaymentAfterAuth = false;
    showScreen(paymentScreen);
    return;
}

await beginDiagnostic(requestedTestSlug);
    
});

previousButton.addEventListener("click", goPrevious);
nextButton.addEventListener("click", goNext);
submitButton.addEventListener("click", submitDiagnostic);

confidenceSelect.addEventListener("change", () => {
    const question = getCurrentQuestion();
    if (!question) return;

    const answer = state.answers[question.id] || {};
    state.answers[question.id] = {
        ...answer,
        confidence: confidenceSelect.value ? Number(confidenceSelect.value) : null
    };

    saveLocalState();
});

restartButton.addEventListener("click", async () => {
    clearLocalState();
    state = null;
    stopTimer();
    showScreen(landingScreen);
});

showScreen(landingScreen);
refreshDeepAccess();



// ==========================================
// ADMIN PAYMENT PANEL
// ==========================================


async function callAdminManager(action, extra = {}) {
    const session = await getSession();

    if (!session) {
        throw new Error("Please sign in first.");
    }

    const response = await fetch(
        `${SUPABASE_URL}/functions/v1/admin-payment-manager`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_PUBLISHABLE_KEY,
                "Authorization": `Bearer ${session.access_token}`
            },
            body: JSON.stringify({ action, ...extra })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Admin request failed.");
    }

    return result;
}

async function loadAdminPayments() {
    adminPaymentMessage.textContent = "Loading payment requests...";
    adminPaymentList.innerHTML = "";

    try {
        const result = await callAdminManager("list");
        const requests = result.requests || [];

        if (!requests.length) {
            adminPaymentMessage.textContent = "No payment requests found.";
            return;
        }

        adminPaymentMessage.textContent =
            `${requests.length} payment request(s) found.`;

        requests.forEach(request => {
            const card = document.createElement("div");
            card.className = "report-card";
            card.style.marginTop = "14px";

            const details = document.createElement("p");
            details.className = "muted";
            details.textContent =
                `Amount: ₹${request.amount_paise / 100} | ` +
                `UTR: ${request.transaction_reference} | ` +
                `Payer: ${request.payer_name || "Not provided"} | ` +
                `Status: ${request.status.toUpperCase()} | ` +
                `Date: ${new Date(request.created_at).toLocaleString("en-IN")}`;

            const user = document.createElement("p");
            user.className = "muted";
            user.textContent = `Student ID: ${request.user_id}`;

            card.append(details, user);

            if (request.status === "pending") {
                const actions = document.createElement("div");
                actions.style.display = "flex";
                actions.style.gap = "10px";
                actions.style.flexWrap = "wrap";

                const approve = document.createElement("button");
                approve.className = "button";
                approve.textContent = "Approve Payment";

                approve.addEventListener("click", async () => {
                    if (!confirm("Have you verified that ₹49 was received?")) return;

                    approve.disabled = true;

                    try {
                        await callAdminManager("approve", {
                            request_id: request.id
                        });

                        alert("Payment approved. Deep Diagnostic access activated.");
                        await loadAdminPayments();
                        await refreshDeepAccess();
                    } catch (error) {
                        alert(error.message);
                        approve.disabled = false;
                    }
                });

                const reject = document.createElement("button");
                reject.className = "danger-button";
                reject.textContent = "Reject";

                reject.addEventListener("click", async () => {
                    const note = prompt("Reason for rejection (optional):");
                    if (note === null) return;

                    reject.disabled = true;

                    try {
                        await callAdminManager("reject", {
                            request_id: request.id,
                            note
                        });

                        alert("Payment request rejected.");
                        await loadAdminPayments();
                    } catch (error) {
                        alert(error.message);
                        reject.disabled = false;
                    }
                });

                actions.append(approve, reject);
                card.appendChild(actions);
            }

            adminPaymentList.appendChild(card);
        });

    } catch (error) {
        console.error("Admin panel error:", error);
        adminPaymentMessage.textContent = error.message;
    }
}

document.getElementById("refreshAdminPayments")
    ?.addEventListener("click", loadAdminPayments);

document.getElementById("backFromAdmin")
    ?.addEventListener("click", () => showScreen(landingScreen));

adminNavButton?.addEventListener("click", async () => {
    const session = await getSession();
    if (!session || session.user.email?.toLowerCase() !== ADMIN_EMAIL) {
        alert("Administrator access is restricted.");
        return;
    }
    showScreen(adminScreen);
    await loadAdminPayments();
});

// Open the admin panel using this browser-console command:
// openAdminPanel()
window.openAdminPanel = async function () {
    const session = await getSession();
    if (!session || session.user.email?.toLowerCase() !== ADMIN_EMAIL) {
        throw new Error("Administrator access is restricted.");
    }
    showScreen(adminScreen);
    await loadAdminPayments();
};
