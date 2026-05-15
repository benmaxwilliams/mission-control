# Mission Control - Next.js Dashboard

A polished multi-agent dashboard built with Next.js 14, Tailwind CSS, and Shadcn/ui.

## Features

- **Sidebar Navigation** - Overview, Agents, Tools, Activity, Settings
- **Top Nav** - Search with keyboard shortcut (⌘K), notifications, "New Agent" action
- **Agent Status Cards** - Real-time status (online/busy/idle/offline), task count, last active
- **Activity Feed** - Recent events with type icons and timestamps
- **Tool Builder Section** - Card grid showing available tools with status badges
- **Stats Dashboard** - Active agents, tasks today, events, uptime metrics

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS
- Shadcn/ui components
- Lucide React icons

## Deployment

### Vercel (Recommended)

1. Push this repository to GitHub
2. Go to [Vercel](https://vercel.com/new)
3. Import the repository
4. Deploy with default settings (Next.js framework)

The app will auto-deploy on every push to main.

### Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
```

## Project Structure

```
mission-control/
├── app/
│   ├── components/          # New App Router components
│   │   ├── sidebar.tsx
│   │   ├── topnav.tsx
│   │   ├── agent-status-card.tsx
│   │   ├── activity-feed.tsx
│   │   └── tool-builder-section.tsx
│   ├── fonts/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx             # Main dashboard
├── components/
│   └── ui/                  # Shadcn/ui components
├── lib/
│   └── utils.ts             # cn() utility
├── public/
└── package.json
```

## Status

✅ Build successful
✅ Ready for Vercel deployment