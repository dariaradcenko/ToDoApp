import { useEffect, useState } from "react";
import { loadProject, saveProject } from "../services/thesisServices.js";
import { formatTaskDate } from "../utils/taskDates.js";
import { getUsername } from "../services/authServices.js";
import ProjectEditor from "../components/ProjectEditor.jsx";
import UpcomingTasks from "../components/UpcomingTasks.jsx";
import "./HomePage.css";

// Create the homepage
export default function HomePage({
  lists,
  todos,
  loading,
  error,
  isSupervisor,
}) {
  const [project, setProject] = useState(null);
  const [projectLoading, setProjectLoading] = useState(true);
  const [projectError, setProjectError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");

  // Get the user's saved project
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const saved = await loadProject();
        if (active) {
          setProject(saved);
          setProjectError("");
        }
      } catch (err) {
        if (active) setProjectError(err.message);
      } finally {
        if (active) setProjectLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // Helper function that saves the project
  async function handleSave(draft) {
    const savedProject = await saveProject(draft);
    setProject(savedProject);
    setMessage("Saved online");
    setIsEditing(false);
  }

  // Calculate progress from the saved days and create the timeline bar
  const today = new Date();
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const start = project ? new Date(project.startDate).getTime() : 0;
  const end = project ? new Date(project.deadline).getTime() : 0;
  let timelinePercent = 0;
  if (project) {
    const totalTime = end - start;
    const elapsedTime = now - start;
    const percentage = Math.round((elapsedTime / totalTime) * 100);
    timelinePercent = Math.max(0, Math.min(100, percentage));
  }

  // Layout for the homepage
  return (
    <main id="overview" className="home-page">
      <header className="home-header">
        <p className="tasks-page__eyebrow">THESIS WORKSPACE</p>
        <div className="home-heading-row">
          <h1>{`Welcome, ${getUsername()}`}</h1>
          <div className="home-heading-actions">
            <span className="save-message" role="status">
              {projectLoading ? "Loading project…" : message}
            </span>
            {!isSupervisor && (
              <button
                className="edit-project-button"
                type="button"
                disabled={!project || projectLoading || Boolean(projectError)}
                aria-expanded={isEditing}
                aria-controls="project-details"
                onClick={() => {
                  setIsEditing(true);
                  setMessage("");
                }}
              >
                Edit project
              </button>
            )}
          </div>
        </div>
        <p className="page-description">
          {isSupervisor
            ? "Here’s what’s happening with your students' thesis today."
            : "Here’s what’s happening with your thesis today."}
        </p>
      </header>

      {projectError && (
        <p className="workspace-error" role="alert">
          {projectError} Refresh the page to try again.
        </p>
      )}
      {project && (
        <section
          id="project-details"
          className="project-card"
          aria-label="Project details"
        >
          {isEditing ? (
            <ProjectEditor
              project={project}
              onSave={handleSave}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <>
              <div className="project-overview">
                <span className="project-status">{project.status}</span>
                <h2 className="project-title">Project: {project.title}</h2>
                <div className="project-details">
                  <p>
                    <span>
                      Final deadline:{" "}
                      <time
                        dateTime={project.deadline}
                        title={project.deadline}
                      >
                        {formatTaskDate(project.deadline, {
                          month: "long",
                          day: "numeric",
                        })}
                      </time>
                    </span>
                  </p>
                  <p>
                    <span>
                      {project.memberCount} group{" "}
                      {project.memberCount === 1 ? "member" : "members"}
                    </span>
                  </p>
                </div>
              </div>
              <div className="project-timeline">
                <p id="timeline-label">Project timeline</p>
                <div
                  className="timeline-track"
                  role="progressbar"
                  aria-labelledby="timeline-label"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={timelinePercent}
                  aria-valuetext={`${timelinePercent}% of the project timeline has elapsed`}
                >
                  <div
                    className="timeline-elapsed"
                    style={{ width: `${timelinePercent}%` }}
                  />
                </div>
                <div className="timeline-dates">
                  <span>
                    {now < start ? "Starts" : "Started"}{" "}
                    <time
                      dateTime={project.startDate}
                      title={project.startDate}
                    >
                      {formatTaskDate(project.startDate)}
                    </time>
                  </span>
                  <span>
                    Deadline{" "}
                    <time dateTime={project.deadline} title={project.deadline}>
                      {formatTaskDate(project.deadline)}
                    </time>
                  </span>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      <UpcomingTasks
        todos={todos}
        lists={lists}
        loading={loading}
        error={error}
      />
    </main>
  );
}
