# Thesis Workspace

Thesis Workspace is a customized to-do management app for students writing bachelor’s or master’s theses in collaboration with their assigned supervisors. This app helps students track their entire project, including thesis progress and deadlines, while systematically managing individual and shared tasks within their thesis group. For faster communication, students can post questions in the Questions Tab to ask their supervisor for guidance, and the supervisor replies there.

## Features

### Project overview

- View and update project information, including the project title, status, deadline and number of group members.
- Visualize the project timeline.
- View upcoming tasks and deadlines within the next seven days.

### Task management

- Create tasks with a title, due date, and priority level.
- Organize tasks into personal and shared task lists.
- Mark tasks as completed and delete tasks.
- Synchronize shared tasks between thesis group members.

### Supervisor communication

- Submit questions to the supervisor.
- View responses and revisit previous conversations.
- Support communication between supervision meetings through an easily accessible question-and-answer interface.

### Authentication and access control

- Register, log in and log out.
- Automatically create personal task lists and shared-list memberships.
- Distinguish between student and supervisor roles.
- Restrict access to personal tasks while allowing collaboration on shared tasks.
- Allow supervisors only to view shared tasks and respond to questions.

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

The many-to-many relationship between users and task lists is implemented through a `ListMember` join table. Parse pointers establish relationships between entities, while Access Control Lists (ACLs) and Cloud Code support access control and authorization.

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

## Log-ins

Any new user will automatically be assigned the role of a student. We have created one supervisor role in the backend, which can be accessed via the following credentials:

username: professor \
password: hi
