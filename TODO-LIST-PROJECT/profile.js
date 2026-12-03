
// ==========================================
// STUDYSPHERE - STUDENT PROFILE SYSTEM
// ==========================================

const profileForm = document.getElementById("profileForm");

const subjectInput = document.getElementById("subjectInput");
const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectList = document.getElementById("subjectList");

const successMessage = document.getElementById("successMessage");
const profileSummary = document.getElementById("profileSummary");

let subjects = [];
let currentUser = null;

// Status message
const statusMessage = document.createElement("p");
statusMessage.setAttribute("role", "status");
statusMessage.setAttribute("aria-live", "polite");
profileForm.before(statusMessage);

// Edit button
const editButton = document.createElement("button");
editButton.type = "button";
editButton.textContent = "Edit My Profile";
editButton.className = "submit-btn";
editButton.hidden = true;

successMessage.appendChild(editButton);

// ==========================================
// DISPLAY STATUS
// ==========================================

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.style.color = isError ? "#c03955" : "#43865c";
}

// ==========================================
// ADD SUBJECT
// ==========================================

function addSubject() {
    const subject = subjectInput.value.trim();

    if (!subject) {
        showStatus("Please enter a subject name.", true);
        subjectInput.focus();
        return;
    }

    const exists = subjects.some(
        item => item.toLowerCase() === subject.toLowerCase()
    );

    if (exists) {
        showStatus("This subject has already been added.", true);
        return;
    }

    subjects.push(subject);

    subjectInput.value = "";

    displaySubjects();
    showStatus("");
    subjectInput.focus();
}

// ==========================================
// DISPLAY SUBJECTS
// ==========================================

function displaySubjects() {
    subjectList.innerHTML = "";

    subjects.forEach((subject, index) => {
        const tag = document.createElement("div");
        tag.className = "subject-tag";

        const name = document.createElement("span");
        name.textContent = subject;

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.className = "remove-subject";
        removeButton.setAttribute("aria-label", `Remove ${subject}`);

        removeButton.addEventListener("click", () => {
            subjects.splice(index, 1);
            displaySubjects();
        });

        tag.append(name, removeButton);
        subjectList.appendChild(tag);
    });
}

addSubjectBtn.addEventListener("click", addSubject);

subjectInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        addSubject();
    }
});

// ==========================================
// SET RADIO VALUE
// ==========================================

function setRadioValue(name, value) {
    document.querySelectorAll(`input[name="${name}"]`)
        .forEach(input => {
            input.checked = input.value === value;
        });
}

// ==========================================
// LOAD EXISTING PROFILE
// ==========================================

async function loadProfile() {
    try {
        const { data, error } = await supabaseClient.auth.getUser();

        if (error) throw error;

        currentUser = data.user;

        if (!currentUser) {
            profileForm.hidden = true;
            showStatus("Please log in before creating your study profile.", true);

            const loginLink = document.createElement("a");
            loginLink.href = "auth.html";
            loginLink.textContent = "Go to Login";
            statusMessage.appendChild(document.createElement("br"));
            statusMessage.appendChild(loginLink);

            return;
        }

        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("*")
                .eq("id", currentUser.id)
                .maybeSingle();

        if (profileError) throw profileError;

        if (profile) {
            document.getElementById("studentName").value =
                profile.full_name || "";

            subjects = Array.isArray(profile.subjects)
                ? [...profile.subjects]
                : [];

            displaySubjects();

            setRadioValue("studyStyle", profile.study_style);
            setRadioValue("studyTime", profile.preferred_time);
            setRadioValue("interaction", profile.interaction_preference);
            setRadioValue("groupSize", profile.group_size);
        }

        showStatus("Your profile is ready!");

    } catch (error) {
        console.error("Profile loading error:", error);
        showStatus(error.message || "Unable to load your profile.", true);
    }
}

// ==========================================
// SAVE PROFILE TO SUPABASE
// ==========================================

profileForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
        showStatus("Please log in first.", true);
        return;
    }

    if (subjects.length === 0) {
        showStatus("Please add at least one subject.", true);
        subjectInput.focus();
        return;
    }

    const studentProfile = {
        id: currentUser.id,

        full_name: document.getElementById("studentName").value.trim(),

        subjects: [...subjects],

        study_style: document.querySelector(
            'input[name="studyStyle"]:checked'
        )?.value || "",

        preferred_time: document.querySelector(
            'input[name="studyTime"]:checked'
        )?.value || "",

        interaction_preference: document.querySelector(
            'input[name="interaction"]:checked'
        )?.value || "",

        group_size: document.querySelector(
            'input[name="groupSize"]:checked'
        )?.value || "",

        updated_at: new Date().toISOString()
    };

    if (!studentProfile.full_name) {
        showStatus("Please enter your name.", true);
        return;
    }

    const submitButton = profileForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Saving Profile...";

    try {
        const { error } = await supabaseClient
            .from("profiles")
            .upsert(studentProfile, {
                onConflict: "id"
            });

        if (error) throw error;

        // Display success
        profileForm.hidden = true;
        successMessage.hidden = false;
        editButton.hidden = false;

        profileSummary.textContent =
            `Welcome, ${studentProfile.full_name}! ` +
            `Your profile has been saved successfully. ` +
            `Study style: ${studentProfile.study_style}. ` +
            `Subjects: ${subjects.join(", ")}.`;

        showStatus("");

    } catch (error) {
        console.error("Profile saving error:", error);

        showStatus(
            error.message || "Unable to save your profile. Please try again.",
            true
        );

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Save My Study Profile ✨";
    }
});

// ==========================================
// EDIT PROFILE
// ==========================================

editButton.addEventListener("click", () => {
    successMessage.hidden = true;
    profileForm.hidden = false;

    showStatus("You can now edit your profile.");
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ==========================================
// INITIALIZE
// ==========================================

loadProfile();
