# ToDoApp
# Thesis Workspace

Thesis Workspace is a web application developed as part of the Technical Interaction Design course at the IT University of Copenhagen, Autumn 2026.

The application supports thesis students in organising their individual work, coordinating shared responsibilities and communicating with their supervisor. It brings task management, project planning and supervisor communication together in one workspace.

## Features

### Project overview
- View and update project information, including the project title, status, deadline and number of group members.
- Visualise the project timeline.
- View upcoming tasks and deadlines within the next seven days.

### Task management
- Create tasks with a title, due date and priority level.
- Organise tasks into personal and shared task lists.
- Mark tasks as completed and delete tasks.
- Synchronise shared tasks between thesis group members.

### Supervisor communication
- Submit questions to the supervisor.
- View responses and revisit previous conversations.
- Support communication between supervision meetings through a dedicated question-and-reply interface.

### Authentication and access control
- Register, log in and log out.
- Automatically create personal task lists and shared-list memberships.
- Distinguish between student and supervisor roles.
- Restrict access to personal tasks while allowing collaboration on shared tasks.
- Allow supervisors to view shared tasks and respond to questions.

## Technologies

- **React** – component-based user interface and state management.
- **JavaScript** – application logic.
- **CSS** – visual styling and responsive layouts.
- **React Router** – navigation between pages.
- **Vite** – development environment and build tool.
- **Back4App / Parse** – database, authentication and access control.
- **Parse Cloud Code** – server-side operations and permission checks.
- **Vercel** – deployment.
- **GitHub** – version control and collaboration.

## Application structure

The application follows a service-layer architecture, separating user interface components from backend operations.

- `components/` – reusable interface components.
- `pages/` – application pages and page-specific styling.
- `services/` – communication with Back4App and authentication services.
- `hooks/` – reusable React hooks, including automatic data refresh.
- `utils/` – utility functions for date formatting and task filtering.
- `App.css` – shared styling and global design variables.

## Data model

The application uses Back4App to store users, projects, task lists, tasks, list memberships, questions and replies.

The many-to-many relationship between users and task lists is implemented through a `ListMember` join table. Parse pointers establish relationships between entities, while Access Control Lists (ACLs) and Cloud Code support access control and authorisation.

## Running the application locally

Clone the repository:

```bash
git clone https://github.com/dariaradcenko/ToDoApp.git
```

Navigate to the project directory:

```bash
cd ToDoApp
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Live application

[Open Thesis Workspace](https://to-do-app-group4-3dd7.vercel.app)

## Accessibility

The application incorporates accessibility considerations such as semantic HTML, associated form labels, keyboard navigation, visible focus indicators and descriptive error messages.

## Project team

Developed by Group 4 as part of the Technical Interaction Design course.

IT University of Copenhagen  
Autumn 2026
