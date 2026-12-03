
let isSignup = true;

const authForm = document.getElementById("authForm");
const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");
const nameGroup = document.getElementById("nameGroup");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const authMessage = document.getElementById("authMessage");
const switchText = document.getElementById("switchText");
const switchLink = document.getElementById("switchLink");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");

// Switch between Signup and Login
function showSignup() {
    isSignup = true;

    signupTab.classList.add("active");
    loginTab.classList.remove("active");

    nameGroup.style.display = "block";
    fullName.required = true;

    formTitle.textContent = "Create Account";
    submitBtn.textContent = "Create Account";

    switchText.innerHTML =
        'Already have an account? <a href="#" id="switchLink">Login</a>';

    updateSwitchLink();
    authMessage.textContent = "";
}

function showLogin() {
    isSignup = false;

    loginTab.classList.add("active");
    signupTab.classList.remove("active");

    nameGroup.style.display = "none";
    fullName.required = false;

    formTitle.textContent = "Welcome Back";
    submitBtn.textContent = "Login";

    switchText.innerHTML =
        'Don\'t have an account? <a href="#" id="switchLink">Sign Up</a>';

    updateSwitchLink();
    authMessage.textContent = "";
}

function updateSwitchLink() {
    const link = document.getElementById("switchLink");

    link.addEventListener("click", function(event) {
        event.preventDefault();

        if (isSignup) {
            showLogin();
        } else {
            showSignup();
        }
    });
}

signupTab.addEventListener("click", showSignup);
loginTab.addEventListener("click", showLogin);

updateSwitchLink();

// Signup and Login with Supabase
authForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    authMessage.textContent = "";
    authMessage.style.color = "#8962b8";

    submitBtn.disabled = true;
    submitBtn.textContent = "Please wait...";

    try {

        if (isSignup) {

            const name = fullName.value.trim();

            if (!name) {
                throw new Error("Please enter your full name.");
            }

            const { data, error } = await supabaseClient.auth.signUp({
                email: email.value.trim(),
                password: password.value,
                options: {
                    data: {
                        full_name: name
                    }
                }
            });

            if (error) throw error;

            if (data.session) {

                authMessage.textContent =
                    "Account created successfully! Redirecting...";

                window.location.href = "profile.html";

            } else {

                authMessage.style.color = "#b07835";

                authMessage.textContent =
                    "Account created! Please check your email and verify your account. Then log in.";

                submitBtn.disabled = false;
                submitBtn.textContent = "Create Account";

            }

        } else {

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email: email.value.trim(),
                    password: password.value
                });

            if (error) throw error;

            authMessage.textContent =
                "Login successful! Redirecting...";

            window.location.href = "dashboard.html";

        }

    } catch (error) {

        authMessage.style.color = "#d9534f";
        authMessage.textContent = error.message;

        submitBtn.disabled = false;
        submitBtn.textContent = isSignup
            ? "Create Account"
            : "Login";

    }

});
