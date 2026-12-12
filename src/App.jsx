import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Parse, { configured } from "./services/parse.js";
import AuthPage from "./pages/AuthPage.jsx";
import Workspace from "./components/Workspace.jsx";
import "./App.css";

// Build the app
function App() {
  const [user, setUser] = useState(() =>
    configured ? Parse.User.current() : null,
  );

  // Store user
  function handleAuthenticated(loggedInUser) {
    setUser(loggedInUser);
  }

  // Log out the server
  function handleLogout() {
    Parse.User.logOut().then(() => setUser(null));
  }

  // Error when Back4App keys are missing
  if (!configured) {
    return (
      <p>The project service is not configured. Please check your .env file.</p>
    );
  }

  // Show login page if the user is not logged in
  if (!user) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/overview" replace />} />
      <Route
        path="/*"
        element={<Workspace userId={user.id} onLogout={handleLogout} />}
      />
    </Routes>
  );
}

export default App;
