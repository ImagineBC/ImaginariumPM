/* ============================================================
   Auth — Password gate with SHA-256
   ============================================================ */

const Auth = (() => {
  const SESSION_KEY = "imaginarium-pm-auth";
  const HASH = "600587f7d24faffd777aaaf43d0d05118fa9d75c8a5d3f54f58f9dbec8d7d83e";

  async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  }

  function isAuthenticated() {
    return localStorage.getItem(SESSION_KEY) === HASH;
  }

  async function login(password) {
    console.log("entered function Auth.login");
    const hash = await sha256(password);
    if (hash === HASH) {
      localStorage.setItem(SESSION_KEY, HASH);
      return true;
    }
    return false;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function init() {
    console.log("entered function Auth.init");
    const loginScreen = document.getElementById("login-screen");
    const appEl = document.getElementById("app-content");
    const loginBtn = document.getElementById("login-btn");
    const loginInput = document.getElementById("login-password");
    const loginError = document.getElementById("login-error");

    if (isAuthenticated()) {
      loginScreen.style.display = "none";
      appEl.style.display = "flex";
      return true;
    }

    loginScreen.style.display = "flex";
    appEl.style.display = "none";

    async function handleLogin() {
      const pw = loginInput.value;
      if (!pw) {
        loginInput.focus();
        return;
      }

      loginBtn.disabled = true;
      loginBtn.textContent = "...";

      const ok = await login(pw);
      if (ok) {
        loginScreen.style.display = "none";
        appEl.style.display = "flex";
        App.init();
      } else {
        loginError.style.display = "block";
        loginInput.value = "";
        loginInput.focus();
        loginBtn.disabled = false;
        loginBtn.textContent = "Enter";
        // Shake animation
        loginError.classList.remove("shake");
        void loginError.offsetWidth;
        loginError.classList.add("shake");
      }
    }

    loginBtn.addEventListener("click", handleLogin);
    loginInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handleLogin();
      loginError.style.display = "none";
    });

    // Focus password input
    setTimeout(() => loginInput.focus(), 100);
    return false;
  }

  return { init, isAuthenticated, logout };
})();
