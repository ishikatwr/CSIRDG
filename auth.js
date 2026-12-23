(() => {
    "use strict";

    const SUPABASE_URL = "https://nydcbourltwjfoaljhsv.supabase.co";
    const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_U03kApE3h1y0jd2BxvoWlw_xGhL__6y";

    // app.js also uses these names for Edge Function requests.
    // Expose them globally while keeping this file's local declarations scoped.
    window.SUPABASE_URL = SUPABASE_URL;
    window.SUPABASE_PUBLISHABLE_KEY = SUPABASE_PUBLISHABLE_KEY;

    // Keep the exact current page URL. The query marker tells this same page
    // to open the reset form after Supabase establishes the recovery session.
    const currentPage = new URL(window.location.href);
    currentPage.search = "";
    currentPage.hash = "";
    const PASSWORD_RESET_REDIRECT_URL = currentPage.toString() + "?mode=reset";

    // IIFE keeps declarations private and prevents collisions with app.js.
    const client = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );
    window.supabaseClient = client; // app.js uses this shared client.

    const el = (id) => document.getElementById(id);
    const authScreen = el("authScreen");
    const resetScreen = el("resetPasswordScreen");
    const resetForm = el("resetPasswordForm");
    const resetMessage = el("resetPasswordMessage");

    function showResetScreen(message) {
        // Do not change the normal landing/test/report screen flow.
        authScreen?.classList.add("hidden");
        resetScreen?.classList.remove("hidden");
        if (resetMessage && message) resetMessage.textContent = message;
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function isResetReturn() {
        const params = new URLSearchParams(window.location.search);
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        return params.get("mode") === "reset" ||
               params.has("code") ||
               hash.get("type") === "recovery" ||
               (hash.has("access_token") && hash.has("refresh_token"));
    }

    // Register immediately. Supabase emits PASSWORD_RECOVERY after it has
    // parsed the email link and established the recovery session.
    client.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY" && session) {
            showResetScreen("Your reset link is verified. Choose a new password.");
        }
    });

    // Fallback for clients where the event is emitted before the UI callback
    // has completed, and for PKCE links that return with ?code=...
    async function checkRecoveryReturn() {
        if (!isResetReturn()) return;

        try {
            const { data, error } = await client.auth.getSession();
            if (error) throw error;

            if (data?.session) {
                showResetScreen("Your reset link is verified. Choose a new password.");
            } else {
                showResetScreen(
                    "The reset session could not be verified. Please request a fresh reset email and open its newest link."
                );
            }
        } catch (error) {
            console.error("Password recovery session check failed:", error);
            showResetScreen(
                "We couldn't verify this reset link. Please request a fresh reset email and try again."
            );
        }
    }

    const forgotButton = el("forgotPasswordButton");
    forgotButton?.addEventListener("click", async () => {
        const emailInput = el("email");
        const message = el("authMessage");
        const email = emailInput?.value.trim();

        if (!email) {
            if (message) message.textContent =
                "Enter your registered email address first.";
            emailInput?.focus();
            return;
        }

        forgotButton.disabled = true;
        if (message) message.textContent = "Sending password-reset email...";

        try {
            const { error } = await client.auth.resetPasswordForEmail(email, {
                redirectTo: PASSWORD_RESET_REDIRECT_URL
            });
            if (error) throw error;

            if (message) message.textContent =
                "Password-reset email sent. Open the newest email to continue.";
        } catch (error) {
            console.error("Password reset email error:", error);
            if (message) message.textContent =
                error.message || "Could not send the reset email.";
        } finally {
            forgotButton.disabled = false;
        }
    });

    resetForm?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const password = el("newPassword")?.value || "";
        const confirmPassword = el("confirmNewPassword")?.value || "";
        const submit = resetForm.querySelector('button[type="submit"]');

        if (password.length < 6) {
            resetMessage.textContent = "Password must be at least 6 characters long.";
            return;
        }
        if (password !== confirmPassword) {
            resetMessage.textContent = "The passwords do not match.";
            return;
        }

        submit.disabled = true;
        resetMessage.textContent = "Updating your password...";

        try {
            const { data, error: sessionError } = await client.auth.getSession();
            if (sessionError) throw sessionError;
            if (!data?.session) {
                throw new Error(
                    "Your reset session has expired. Request a new reset email and open the newest link."
                );
            }

            const { error } = await client.auth.updateUser({ password });
            if (error) throw error;

            resetMessage.textContent =
                "Password updated successfully. You can now sign in with your new password.";

            await client.auth.signOut();

            // Remove recovery parameters and return to the same CSIRDG page.
            setTimeout(() => {
                const cleanUrl = new URL(window.location.href);
                cleanUrl.search = "";
                cleanUrl.hash = "";
                window.location.replace(cleanUrl.toString());
            }, 1600);
        } catch (error) {
            console.error("Password update error:", error);
            resetMessage.textContent =
                error.message || "Could not update your password.";
        } finally {
            submit.disabled = false;
        }
    });

    checkRecoveryReturn();
})();
