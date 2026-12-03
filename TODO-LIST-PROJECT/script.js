
// ==========================================
// STUDYSPHERE - SIGNUP & LOGIN
// ==========================================

const authForm = document.getElementById("authForm");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");

const nameField = document.getElementById("nameField");
const authButton = document.getElementById("authButton");
const toggleAuth = document.getElementById("toggleAuth");
const authMessage = document.getElementById("authMessage");

let isLogin = false;


// ==========================================
// SWITCH BETWEEN LOGIN AND SIGNUP
// ==========================================

toggleAuth.addEventListener("click", function () {

    isLogin = !isLogin;

    authButton.textContent = isLogin
        ? "Login"
        : "Create Account";

    toggleAuth.textContent = isLogin
        ? "Create Account"
        : "Login";

    nameField.style.display = isLogin
        ? "none"
        : "block";

    fullName.required = !isLogin;

    password.autocomplete = isLogin
        ? "current-password"
        : "new-password";

    authMessage.textContent = "";

});


// ==========================================
// SHOW MESSAGES
// ==========================================

function showMessage(message, success = false) {

    authMessage.textContent = message;

    authMessage.style.color = success
        ? "#238b55"
        : "#d04b4b";
}


// ==========================================
// SIGNUP AND LOGIN
// ==========================================

authForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const userEmail = email.value.trim();
    const userPassword = password.value;
    const userName = fullName.value.trim();

    if (!isLogin && !userName) {
        showMessage("Please enter your full name.");
        return;
    }

    authButton.disabled = true;
    authButton.textContent = "Please wait...";

    showMessage("");

    try {

        if (isLogin) {

            // LOGIN EXISTING STUDENT

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email: userEmail,
                    password: userPassword
                });

            if (error) throw error;

            if (data.user) {
                window.location.href = "profile.html";
            }

        } else {

            // REGISTER NEW STUDENT

            const { data, error } =
                await supabaseClient.auth.signUp({

                    email: userEmail,

                    password: userPassword,

                    options: {
                        data: {
                            full_name: userName
                        }
                    }

                });

            if (error) throw error;

            if (data.session) {

                showMessage(
                    "Account created successfully! Redirecting...",
                    true
                );

                window.location.href = "profile.html";

            } else {

                showMessage(
                    "Account created! Please verify your email, then log in.",
                    true
                );

                isLogin = true;

                authButton.textContent = "Login";
                toggleAuth.textContent = "Create Account";

                nameField.style.display = "none";
                fullName.required = false;

            }

        }

    } catch (error) {

        showMessage(error.message);

    } finally {

        authButton.disabled = false;

        authButton.textContent = isLogin
            ? "Login"
            : "Create Account";

    }

});
