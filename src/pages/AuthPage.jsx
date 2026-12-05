import { useState } from "react";
import Parse from "parse";
import { createPrivateList } from "../services/listServices";
import "./AuthPage.css";

export default function AuthPage({ onAuthenticated }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSignUp(e) {
    e.preventDefault();
    setError("");
    try {
      const user = new Parse.User();
      user.set("username", username);
      user.set("password", password);
      await user.signUp();
      await createPrivateList();
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await Parse.User.logIn(username, password);
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <h1>Welcome</h1>
        <p className="auth-subtitle">Log in to your thesis workspace</p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        {/* Pressing Enter logs in, because Log In is the form's submit button */}
        <form className="auth-form" onSubmit={handleLogin}>
          <label htmlFor="auth-username">Username</label>
          <input
            id="auth-username"
            type="text"
            placeholder="Username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" className="auth-button auth-button--primary">
            Log In
          </button>
          <button
            type="button"
            className="auth-button auth-button--secondary"
            onClick={handleSignUp}
          >
            Sign Up
          </button>
        </form>
      </div>
    </main>
  );
}
