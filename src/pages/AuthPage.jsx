import { useState } from "react";
import { signUp, logIn } from "../services/authServices";
import "./AuthPage.css";

// Create the authentication page
export default function AuthPage({ onAuthenticated }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Allow new users to sign up
  async function handleSignUp(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await signUp(username, password);
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
    }
  }

  // Allow existing users to log in
  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await logIn(username, password);
      onAuthenticated(user);
    } catch (err) {
      setError(err.message);
    }
  }

  // Layout of the authentication page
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
