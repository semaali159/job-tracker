# Job Tracker

A personal job application tracker built around a Trello-style Kanban board. Every job application is a card that moves through the stages of your job hunt, from the first time you spot an interesting role to an interview, an offer, or a rejection.

> My first practice project, built to learn the Next.js App Router and full-stack authentication.

## Features

- Sign up and log in with [better-auth](https://www.better-auth.com/)
- A default **Job Hunt** board is created automatically for every new user
- Five default columns: **Wish List**, **Applied**, **Interviewing**, **Offer**, **Rejected**
- Add a job application through a dialog form
- Edit any application: company, position, description, salary, job URL, tags, and notes
- Move applications between columns (the board order is kept)
- Clean, responsive UI with shadcn/ui and Tailwind CSS

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Icons | lucide-react |
| Authentication | better-auth |
| Database | MongoDB with Mongoose |

## How It Works

1. A user signs up or logs in through better-auth. Data is stored in MongoDB.
2. When a new user is created, a board named `Job Hunt` is created with its five default columns.
3. The `/dashboard` page loads the user's board, its columns, and the job applications inside each column, then passes them to the `KanbanBoard` component.
4. Each application is rendered as a card in `job-application-card.tsx` (company, position, description, tags, and job link).
5. New applications are created from `create-job-dialog.tsx`. On save, a `JobApplication` is created, linked to the user, board, and column, and the dashboard data is refreshed.
6. Editing and moving applications is handled by `updateJobApplication` in `lib/actions/job-applications.ts`. Moving a card changes its `columnId` and reorders the cards in the new column.

## Data Models

- **Board**: the user's board
- **Column**: a column belonging to a board
- **JobApplication**: a job application linked to a user, board, and column

## Getting Started

### Prerequisites

- Node.js 18 or later
- A MongoDB database (local or MongoDB Atlas)

### Installation

```bash
git clone https://github.com/semaali159/job-tracker.git
cd job-tracker
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
MONGO_URI=your_mongodb_connection_string
BETTER_AUTH_SECRET=your_random_secret
BETTER_AUTH_URL=http://localhost:3000
```

### Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Roadmap

- [ ] Drag and drop between columns
- [ ] Search and filter by tag or company
- [ ] Custom columns
- [ ] Deadline and follow-up reminders

## What I Learned

- Structuring a Next.js App Router project with server components and server actions
- Authentication with better-auth
- Modeling relational-style data with Mongoose
- Building a UI with shadcn/ui and Tailwind CSS

## License

This project is for learning purposes.