
// ==========================================
// STUDYSPHERE - STUDENT MATCHING SYSTEM
// ==========================================

const myProfileInfo = document.getElementById("myProfileInfo");
const matchCount = document.getElementById("matchCount");
const loadingMessage = document.getElementById("loadingMessage");
const matchesContainer = document.getElementById("matchesContainer");
const emptyMessage = document.getElementById("emptyMessage");
const matchesError = document.getElementById("matchesError");
const requestsContainer = document.getElementById("requestsContainer");
const logoutButton = document.getElementById("logoutButton");

let currentUser = null;
let myProfile = null;
let allProfiles = [];
let allRequests = [];

// ==========================================
// SAFE HTML TEXT
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ==========================================
// COMPATIBILITY SCORE
// ==========================================

function calculateCompatibility(student) {
    let score = 0;

    const mySubjects = myProfile.subjects || [];
    const theirSubjects = student.subjects || [];

    const sharedSubjects = mySubjects.filter(subject =>
        theirSubjects.some(
            item => item.toLowerCase() === subject.toLowerCase()
        )
    );

    // Shared subjects: maximum 50 points
    const subjectDenominator = Math.max(
        mySubjects.length,
        theirSubjects.length,
        1
    );

    score += (sharedSubjects.length / subjectDenominator) * 50;

    // Study style: 15 points
    if (
        myProfile.study_style &&
        myProfile.study_style === student.study_style
    ) {
        score += 15;
    }

    // Preferred study time: 15 points
    if (
        myProfile.preferred_time &&
        myProfile.preferred_time === student.preferred_time
    ) {
        score += 15;
    }

    // Interaction preference: 10 points
    if (
        myProfile.interaction_preference &&
        myProfile.interaction_preference ===
        student.interaction_preference
    ) {
        score += 10;
    }

    // Group size: 10 points
    if (
        myProfile.group_size &&
        myProfile.group_size === student.group_size
    ) {
        score += 10;
    }

    return {
        score: Math.round(score),
        sharedSubjects
    };
}

// ==========================================
// FIND EXISTING CONNECTION
// ==========================================

function getStudentRequest(studentId) {
    return allRequests.find(request =>
        (request.sender_id === currentUser.id &&
         request.receiver_id === studentId) ||
        (request.sender_id === studentId &&
         request.receiver_id === currentUser.id)
    );
}

// ==========================================
// DISPLAY MY PROFILE
// ==========================================

function displayMyProfile() {
    const subjects = (myProfile.subjects || []).join(", ");

    myProfileInfo.textContent =
        `${myProfile.full_name} · ${myProfile.study_style || "Study style not set"} · ` +
        `${myProfile.preferred_time || "Time not set"} · Subjects: ${subjects}`;
}

// ==========================================
// DISPLAY STUDENT MATCHES
// ==========================================

function displayMatches() {
    matchesContainer.innerHTML = "";

    const matches = allProfiles
        .filter(student =>
            student.id !== currentUser.id &&
            student.full_name
        )
        .map(student => ({
            ...student,
            ...calculateCompatibility(student)
        }))
        .sort((a, b) => b.score - a.score);

    matchCount.textContent =
        `${matches.length} ${matches.length === 1 ? "Student" : "Students"}`;

    loadingMessage.hidden = true;
    emptyMessage.hidden = matches.length !== 0;

    if (matches.length === 0) {
        return;
    }

    matches.forEach(student => {
        const request = getStudentRequest(student.id);

        let buttonText = "Connect with Student";
        let buttonClass = "connect-button";
        let buttonDisabled = false;
        let action = "connect";

        if (request) {
            if (request.status === "accepted") {
                buttonText = "✓ Connected";
                buttonClass += " connected";
                buttonDisabled = true;
            } else if (request.status === "pending") {
                if (request.sender_id === currentUser.id) {
                    buttonText = "Request Sent";
                    buttonClass += " pending";
                    buttonDisabled = true;
                } else {
                    buttonText = "Accept Request";
                    action = "accept";
                }
            } else if (request.status === "rejected") {
                if (request.sender_id === currentUser.id) {
                    buttonText = "Request Declined";
                    buttonClass += " pending";
                    buttonDisabled = true;
                } else {
                    buttonText = "Send New Request";
                }
            }
        }

        const subjectsHTML = (student.subjects || [])
            .map(subject =>
                `<span class="subject-chip">${escapeHTML(subject)}</span>`
            )
            .join("");

        const sharedHTML = student.sharedSubjects.length
            ? student.sharedSubjects.map(subject =>
                `<span class="subject-chip">${escapeHTML(subject)}</span>`
            ).join("")
            : "<span class='detail-tag'>No shared subjects yet</span>";

        const card = document.createElement("article");
        card.className = "match-card";

        card.innerHTML = `
            <div class="match-top">

                <div class="student-avatar">
                    ${escapeHTML(student.full_name.charAt(0).toUpperCase())}
                </div>

                <div class="student-info">
                    <h3>${escapeHTML(student.full_name)}</h3>
                    <p>StudySphere Student</p>
                </div>

                <span class="compatibility">
                    ${student.score}% Match
                </span>

            </div>

            <div class="match-details">
                <span class="detail-tag">
                    🌿 ${escapeHTML(student.study_style || "Not specified")}
                </span>

                <span class="detail-tag">
                    🕒 ${escapeHTML(student.preferred_time || "Not specified")}
                </span>

                <span class="detail-tag">
                    💬 ${escapeHTML(student.interaction_preference || "Not specified")}
                </span>

                <span class="detail-tag">
                    👥 ${escapeHTML(student.group_size || "Not specified")}
                </span>
            </div>

            <div class="match-subjects">
                <h4>Subjects</h4>
                <div class="subject-list">
                    ${subjectsHTML || "No subjects added"}
                </div>
            </div>

            <div class="match-subjects">
                <h4>Shared Subjects</h4>
                <div class="subject-list">
                    ${sharedHTML}
                </div>
            </div>

            <button
                type="button"
                class="${buttonClass}"
                data-action="${action}"
                data-student-id="${escapeHTML(student.id)}"
                ${buttonDisabled ? "disabled" : ""}
            >
                ${buttonText}
            </button>
        `;

        matchesContainer.appendChild(card);
    });
}

// ==========================================
// DISPLAY CONNECTION REQUESTS
// ==========================================

function displayRequests() {
    requestsContainer.innerHTML = "";

    if (allRequests.length === 0) {
        requestsContainer.innerHTML =
            '<p class="status-message">No connection requests yet. Start connecting with students!</p>';
        return;
    }

    const sortedRequests = [...allRequests].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    sortedRequests.forEach(request => {
        const isIncoming = request.receiver_id === currentUser.id;

        const otherStudentId = isIncoming
            ? request.sender_id
            : request.receiver_id;

        const student = allProfiles.find(
            profile => profile.id === otherStudentId
        );

        const studentName = student
            ? student.full_name
            : "StudySphere Student";

        const card = document.createElement("div");
        card.className = "request-card";

        let actionHTML = "";

        if (request.status === "pending" && isIncoming) {
            actionHTML = `
                <button class="connect-button"
                    data-action="accept"
                    data-request-id="${escapeHTML(request.id)}">
                    Accept
                </button>

                <button class="connect-button pending"
                    data-action="reject"
                    data-request-id="${escapeHTML(request.id)}">
                    Decline
                </button>
            `;
        }

        const direction = isIncoming
            ? "Sent you a connection request"
            : "You sent a connection request";

        card.innerHTML = `
            <div class="request-info">
                <h3>${escapeHTML(studentName)}</h3>
                <p>${direction}</p>
            </div>

            <span class="request-status">
                ${escapeHTML(request.status.toUpperCase())}
            </span>

            ${actionHTML}
        `;

        requestsContainer.appendChild(card);
    });
}

// ==========================================
// LOAD MATCHES AND REQUESTS
// ==========================================

async function loadStudyCommunity() {
    try {
        loadingMessage.hidden = false;
        matchesError.textContent = "";

        const { data: authData, error: authError } =
            await supabaseClient.auth.getUser();

        if (authError) throw authError;

        currentUser = authData.user;

        if (!currentUser) {
            window.location.href = "auth.html";
            return;
        }

        // Load current student's profile
        const { data: myData, error: myError } =
            await supabaseClient
                .from("profiles")
                .select("id, full_name, subjects, study_style, preferred_time, interaction_preference, group_size")
                .eq("id", currentUser.id)
                .maybeSingle();

        if (myError) throw myError;

        if (!myData || !myData.subjects?.length) {
            loadingMessage.hidden = true;
            myProfileInfo.textContent =
                "Please complete your study profile first.";

            emptyMessage.hidden = false;
            matchesContainer.innerHTML = "";

            return;
        }

        myProfile = myData;
        displayMyProfile();

        // Load all other student profiles
        const { data: profiles, error: profilesError } =
            await supabaseClient
                .from("profiles")
                .select("id, full_name, subjects, study_style, preferred_time, interaction_preference, group_size")
                .neq("id", currentUser.id);

        if (profilesError) throw profilesError;

        allProfiles = [myProfile, ...(profiles || [])];

        // Load requests involving the current student
        const { data: requests, error: requestsError } =
            await supabaseClient
                .from("connection_requests")
                .select("id, sender_id, receiver_id, status, created_at");

        if (requestsError) throw requestsError;

        allRequests = requests || [];

        displayMatches();
        displayRequests();

    } catch (error) {
        console.error("StudySphere matching error:", error);

        loadingMessage.hidden = true;
        matchesError.textContent =
            error.message || "Unable to load students. Please try again.";
    }
}

// ==========================================
// SEND CONNECTION REQUEST
// ==========================================

async function sendConnectionRequest(studentId) {
    try {
        const existingRequest = getStudentRequest(studentId);

        if (existingRequest) {
            alert("A connection request already exists between you and this student.");
            return;
        }

        const { error } = await supabaseClient
            .from("connection_requests")
            .insert({
                sender_id: currentUser.id,
                receiver_id: studentId,
                status: "pending"
            });

        if (error) throw error;

        alert("Connection request sent successfully! 🌷");

        await loadStudyCommunity();

    } catch (error) {
        console.error("Connection request error:", error);
        alert(error.message || "Unable to send connection request.");
    }
}

// ==========================================
// ACCEPT OR REJECT REQUEST
// ==========================================

async function updateRequest(requestId, newStatus) {
    try {
        const { error } = await supabaseClient
            .from("connection_requests")
            .update({ status: newStatus })
            .eq("id", requestId);

        if (error) throw error;

        alert(
            newStatus === "accepted"
                ? "Connection request accepted! 💜"
                : "Connection request declined."
        );

        await loadStudyCommunity();

    } catch (error) {
        console.error("Request update error:", error);
        alert(error.message || "Unable to update the request.");
    }
}

// ==========================================
// MATCH CARD BUTTONS
// ==========================================

matchesContainer.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button || button.disabled) return;

    const studentId = button.dataset.studentId;
    const action = button.dataset.action;

    button.disabled = true;

    if (action === "connect") {
        await sendConnectionRequest(studentId);
    }

    if (action === "accept") {
        const request = getStudentRequest(studentId);

        if (request && request.receiver_id === currentUser.id) {
            await updateRequest(request.id, "accepted");
        }
    }

    button.disabled = false;
});

// ==========================================
// REQUEST SECTION BUTTONS
// ==========================================

requestsContainer.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button || button.disabled) return;

    const requestId = button.dataset.requestId;
    const action = button.dataset.action;

    button.disabled = true;

    if (action === "accept") {
        await updateRequest(requestId, "accepted");
    }

    if (action === "reject") {
        await updateRequest(requestId, "rejected");
    }

    button.disabled = false;
});

// ==========================================
// LOGOUT
// ==========================================

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        console.error("Logout error:", error);
        alert(error.message);
        logoutButton.disabled = false;
        return;
    }

    window.location.href = "auth.html";
});

// ==========================================
// START APPLICATION
// ==========================================

loadStudyCommunity();
