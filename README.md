# Creative Blogs

A Node.js-based project for creating, managing, and sharing creative blog posts.

## Features

- Create, edit, and delete blog posts
- User authentication and authorization
- Commenting system

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd creative-blogs
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up environment variables:

   - Copy `.env.example` to `.env` and update values as needed.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Install postgrey and redis using docker

   - docker-compose up -d

6. Open [http://localhost:4000](http://localhost:4000) in your browser.

## Scripts

- `pnpm dev` – Start the development server
- `npm run build` – Build the project for production
- `npm start` – Start the production server
- `pnpm prisma migrate dev --name <migration_name>` - Apply migrations
- `prisma:generate` - generate Prisma Client code based on your Prisma schema.
- `prisma:migrate` - Update db schema to match prisma schema
- `pnpm prisma migrate dev --create-only --name <migration_name>`
- `pnpm prisma migrate deploy` - Looks at the migration files already generated (e.g., from migrate dev) and executes all pending SQL migration files against the production database.Des not create new migration files.
- `prisma:studio` - View and Edit Database tables
- `pnpm prisma migrate dev --name add_password_reset_token && pnpm prisma generate` - add a new model in the schema and apply migration and regenerate prisma client

## Folder Structure

```
creative-blogs/
├── src/
├── public/
├── package.json
├── README.md
└── ...
```

## Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## License
