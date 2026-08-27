import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    reload,
    signOut,
    updateProfile,
    GoogleAuthProvider,
    signInWithPopup
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";


// ===============================
// FIREBASE
// ===============================

const firebaseConfig = {
    apiKey: "AIzaSyDK7eTqOXsfqnF4gOBpz58uHM2jKx3dF2A",
    authDomain: "code-mafia-b27e1.firebaseapp.com",
    projectId: "code-mafia-b27e1",
    storageBucket: "code-mafia-b27e1.firebasestorage.app",
    messagingSenderId: "200054721538",
    appId: "1:200054721538:web:f21dab506d4e46df962b1b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();


// ===============================
// ELEMENTS
// ===============================

const nameGroup = document.getElementById("nameGroup");
const nameInput = document.getElementById("nameInput");

const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");

const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");

const mainButton = document.getElementById("mainButton");
const switchButton = document.getElementById("switchButton");

const togglePassword = document.getElementById("togglePassword");
const googleButton = document.getElementById("googleButton");

const message = document.getElementById("message");

const authCard = document.getElementById("authCard");
const verificationCard =
    document.getElementById("verificationCard");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const verificationEmail =
    document.getElementById("verificationEmail");

const checkVerification =
    document.getElementById("checkVerification");

const backButton =
    document.getElementById("backButton");

const verificationMessage =
    document.getElementById("verificationMessage");


// ===============================
// MODE
// ===============================

let loginMode = false;


// ===============================
// PASSWORD SHOW / HIDE
// ===============================

if (togglePassword) {

    togglePassword.addEventListener("click", () => {

        if (passwordInput.type === "password") {

            passwordInput.type = "text";

            togglePassword.textContent = "🙈";

            togglePassword.setAttribute(
                "aria-label",
                "Hide password"
            );

        } else {

            passwordInput.type = "password";

            togglePassword.textContent = "👁";

            togglePassword.setAttribute(
                "aria-label",
                "Show password"
            );
        }

    });

}


// ===============================
// EMAIL VALIDATION
// ===============================

function isValidEmail(email) {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

}


// ===============================
// INPUT COLORS
// ===============================

function valid(input) {

    input.classList.remove("error");

    input.classList.add("valid");

}


function invalid(input) {

    input.classList.remove("valid");

    input.classList.add("error");

}


function normal(input) {

    input.classList.remove("valid");

    input.classList.remove("error");

}


// ===============================
// NAME VALIDATION
// ===============================

function validateName() {

    const name = nameInput.value.trim();

    if (name.length < 2) {

        invalid(nameInput);

        nameError.textContent =
            "Please enter your name.";

        nameError.classList.add("show");

        return false;
    }

    valid(nameInput);

    nameError.textContent = "";

    nameError.classList.remove("show");

    return true;
}


// ===============================
// EMAIL VALIDATION
// ===============================

function validateEmail() {

    const email = emailInput.value.trim();

    if (!isValidEmail(email)) {

        invalid(emailInput);

        emailError.textContent =
            "Please enter a valid email address.";

        emailError.classList.add("show");

        return false;
    }

    valid(emailInput);

    emailError.textContent = "";

    emailError.classList.remove("show");

    return true;
}


// ===============================
// PASSWORD VALIDATION
// ===============================

function validatePassword() {

    const password = passwordInput.value;

    if (password.length < 6) {

        invalid(passwordInput);

        passwordError.textContent =
            "Password must contain at least 6 characters.";

        passwordError.classList.add("show");

        return false;
    }

    valid(passwordInput);

    passwordError.textContent = "";

    passwordError.classList.remove("show");

    return true;
}


// ===============================
// LIVE VALIDATION
// ===============================

nameInput.addEventListener("input", () => {

    if (!loginMode && nameInput.value.length > 0) {

        validateName();

    }

});


emailInput.addEventListener("input", () => {

    if (emailInput.value.length > 0) {

        validateEmail();

    }

});


passwordInput.addEventListener("input", () => {

    if (passwordInput.value.length > 0) {

        validatePassword();

    }

});


// ===============================
// LOGIN / SIGN UP SWITCH
// ===============================

switchButton.addEventListener("click", () => {

    loginMode = !loginMode;

    normal(nameInput);
    normal(emailInput);
    normal(passwordInput);

    nameError.classList.remove("show");
    emailError.classList.remove("show");
    passwordError.classList.remove("show");

    message.textContent = "";

    if (loginMode) {

        formTitle.textContent =
            "Welcome back";

        formSubtitle.textContent =
            "Login to your CODE MAFIA account.";

        nameGroup.classList.add("hidden");

        mainButton.innerHTML =
            "Login <span>→</span>";

        switchButton.innerHTML =
            "Don't have an account? <b>Sign up</b>";

        passwordInput.autocomplete =
            "current-password";

    } else {

        formTitle.textContent =
            "Create your account";

        formSubtitle.textContent =
            "Create an account to join CODE MAFIA.";

        nameGroup.classList.remove("hidden");

        mainButton.innerHTML =
            "Create Account <span>→</span>";

        switchButton.innerHTML =
            "Already have an account? <b>Login</b>";

        passwordInput.autocomplete =
            "new-password";
    }

});


// ===============================
// MAIN BUTTON
// ===============================

mainButton.addEventListener("click", async () => {

    message.textContent = "";

    if (loginMode) {

        await login();

    } else {

        await createAccount();

    }

});


// ===============================
// CREATE ACCOUNT
// ===============================

async function createAccount() {

    const nameOK = validateName();
    const emailOK = validateEmail();
    const passwordOK = validatePassword();

    if (!nameOK || !emailOK || !passwordOK) {

        return;

    }

    try {

        mainButton.disabled = true;

        mainButton.innerHTML =
            "Creating account...";


        const name =
            nameInput.value.trim();

        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;


        // إنشاء حساب حقيقي في Firebase

        const credential =
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );


        // ===============================
        // حفظ الاسم الحقيقي في Firebase
        // ===============================

        await updateProfile(
            credential.user,
            {
                displayName: name
            }
        );


        // حفظ الاسم محليًا أيضًا

        localStorage.setItem(
            "codeMafiaName",
            name
        );


        // إرسال رسالة تأكيد حقيقية

        await sendEmailVerification(
            credential.user
        );


        verificationEmail.textContent =
            email;

        verificationMessage.textContent =
            "Verification email sent. Check your inbox.";


        authCard.classList.add("hidden");

        verificationCard.classList.remove(
            "hidden"
        );


    } catch (error) {

        console.error(
            "CREATE ACCOUNT ERROR:",
            error
        );

        message.textContent =
            firebaseError(error.code);

        mainButton.disabled = false;

        mainButton.innerHTML =
            "Create Account <span>→</span>";
    }

}


// ===============================
// EMAIL / PASSWORD LOGIN
// ===============================

async function login() {

    const emailOK = validateEmail();

    const passwordOK = validatePassword();

    if (!emailOK || !passwordOK) {

        return;

    }


    try {

        mainButton.disabled = true;

        mainButton.innerHTML =
            "Logging in...";


        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;


        // Firebase يتحقق من البيانات الحقيقية

        const credential =
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );


        await reload(
            credential.user
        );


        // تحديث الاسم من Firebase

        if (credential.user.displayName) {

            localStorage.setItem(
                "codeMafiaName",
                credential.user.displayName
            );

        }


        // التأكد من الإيميل

        if (!credential.user.emailVerified) {

            verificationEmail.textContent =
                credential.user.email;

            verificationMessage.textContent =
                "Please verify your email before entering CODE MAFIA.";

            authCard.classList.add("hidden");

            verificationCard.classList.remove(
                "hidden"
            );

            mainButton.disabled = false;

            mainButton.innerHTML =
                "Login <span>→</span>";

            return;
        }


        // الحساب صحيح والإيميل مؤكد

        window.location.href =
            "./chat.html";


    } catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );

        message.textContent =
            firebaseError(error.code);

        invalid(emailInput);

        invalid(passwordInput);

        mainButton.disabled = false;

        mainButton.innerHTML =
            "Login <span>→</span>";
    }

}


// ===============================
// GOOGLE LOGIN
// ===============================

if (googleButton) {

    googleButton.addEventListener(
        "click",
        async () => {

            try {

                googleButton.disabled = true;

                googleButton.innerHTML =
                    "Connecting...";


                const result =
                    await signInWithPopup(
                        auth,
                        googleProvider
                    );


                const user =
                    result.user;


                if (user.email) {

                    // اسم Google الحقيقي

                    const googleName =
                        user.displayName ||
                        "User";


                    localStorage.setItem(
                        "codeMafiaName",
                        googleName
                    );


                    // الانتقال للشات

                    window.location.href =
                        "./chat.html";
                }


            } catch (error) {

                console.error(
                    "GOOGLE LOGIN ERROR:",
                    error
                );

                message.textContent =
                    googleError(error.code);

                googleButton.disabled =
                    false;

                googleButton.innerHTML =
                    "<span>G</span> Continue with Google";
            }

        }
    );

}


// ===============================
// VERIFY EMAIL
// ===============================

checkVerification.addEventListener(
    "click",
    async () => {

        try {

            if (!auth.currentUser) {

                verificationMessage.textContent =
                    "Please login again.";

                return;
            }


            verificationMessage.textContent =
                "Checking...";


            await reload(
                auth.currentUser
            );


            if (
                auth.currentUser.emailVerified
            ) {

                verificationMessage.textContent =
                    "Email verified successfully!";


                setTimeout(() => {

                    window.location.href =
                        "./chat.html";

                }, 700);


            } else {

                verificationMessage.textContent =
                    "Your email is not verified yet. Please check your inbox.";

            }


        } catch (error) {

            console.error(
                "VERIFICATION ERROR:",
                error
            );

            verificationMessage.textContent =
                "Unable to check verification.";
        }

    }
);


// ===============================
// BACK
// ===============================

backButton.addEventListener(
    "click",
    async () => {

        try {

            await signOut(auth);

        } catch (error) {

            console.error(error);

        }


        verificationCard.classList.add(
            "hidden"
        );

        authCard.classList.remove(
            "hidden"
        );

        verificationMessage.textContent =
            "";


        mainButton.disabled = false;


        mainButton.innerHTML =
            loginMode
                ? "Login <span>→</span>"
                : "Create Account <span>→</span>";

    }
);


// ===============================
// FIREBASE ERRORS
// ===============================

function firebaseError(code) {

    switch (code) {

        case "auth/email-already-in-use":

            return "This email is already registered. Try Login.";


        case "auth/invalid-email":

            return "Invalid email address.";


        case "auth/weak-password":

            return "Password must be at least 6 characters.";


        case "auth/invalid-credential":

            return "The email or password is incorrect.";


        case "auth/user-not-found":

            return "No account exists with this email.";


        case "auth/wrong-password":

            return "The password is incorrect.";


        case "auth/too-many-requests":

            return "Too many attempts. Please wait and try again.";


        case "auth/network-request-failed":

            return "Check your internet connection.";


        case "auth/operation-not-allowed":

            return "Email/Password authentication is not enabled in Firebase.";


        default:

            return "Something went wrong: " + code;
    }

}


// ===============================
// GOOGLE ERRORS
// ===============================

function googleError(code) {

    switch (code) {

        case "auth/popup-closed-by-user":

            return "Google login was cancelled.";


        case "auth/popup-blocked":

            return "Your browser blocked the Google login window.";


        case "auth/account-exists-with-different-credential":

            return "This email already has another login method.";


        case "auth/network-request-failed":

            return "Check your internet connection.";


        case "auth/unauthorized-domain":

            return "This website domain is not authorized in Firebase.";


        case "auth/operation-not-allowed":

            return "Google sign-in is not enabled in Firebase.";


        default:

            return "Google login failed: " + code;
    }

}