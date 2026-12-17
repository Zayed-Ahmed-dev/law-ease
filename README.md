# LawEase ⚖️

**AI-powered legal assistance for Indian citizens.**

LawEase is a web-based legal assistance platform designed to help people understand their legal situations, explore available remedies, and take informed next steps under Indian law.

It provides an AI-powered conversational assistant, personalized case management, legal aid resources, grievance portals, and emergency support information through a single platform.

## Features

- **AI Legal Assistant:** Ask questions about everyday legal situations in India and receive contextual guidance powered by Google's Gemini API.
- **Personalized Case Management:** Create and manage legal cases based on conversations, with summaries, urgency levels, action plans, and task tracking.
- **Legal Aid Resources:** Access information about legal aid services and organizations that can help users find appropriate assistance.
- **Grievance Portals:** Discover relevant government grievance platforms and complaint mechanisms.
- **Emergency Support:** Find important helpline information and legal support resources through the SOS section.
- **Focused Legal Guidance:** The assistant is designed specifically for Indian law-related queries and discourages unrelated requests.
- **User Authentication:** Registration, login, logout, and authenticated user sessions.

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Frontend | React |
| Styling | Tailwind CSS |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| AI Integration | Google Gemini API |
| Authentication | Custom authentication |
| Package Manager | pnpm |

## Project Structure

```text
law-ease/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   ├── cases/
│   │   ├── chat/
│   │   ├── health/
│   │   ├── organizations/
│   │   └── resources/
│   ├── assistant/
│   ├── cases/
│   ├── login/
│   ├── sos/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── auth/
│   ├── landing/
│   └── ui/
├── data/
├── lib/
│   ├── ai/
│   ├── auth.ts
│   ├── mongodb.ts
│   └── validators.ts
├── models/
├── public/
├── .env.local
├── package.json
└── README.md
```

## Getting Started

Follow these instructions to run LawEase locally.

### 1. Prerequisites

Make sure you have the following installed:

- Node.js 20 or later
- pnpm
- A MongoDB Atlas account (or another compatible MongoDB deployment)
- A Google AI Studio API key

### 2. Clone the Repository

```bash
git clone https://github.com/Zayed-Ahmed-dev/law-ease.git
cd law-ease
```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory of the project.

Add the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=your_gemini_model_name
AUTH_SECRET=your_secure_random_secret
```

#### Environment Variable Description

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string used by the application to connect to the database. |
| `GEMINI_API_KEY` | API key used to access Google's Gemini models. |
| `GEMINI_MODEL` | Gemini model identifier used for AI-powered legal assistance. |
| `AUTH_SECRET` | Secret used for signing and securing authentication-related tokens or sessions. |

**Important:** Never commit `.env.local` or expose your API keys, database credentials, or authentication secrets publicly.

To generate a secure authentication secret, you can use:

```bash
openssl rand -base64 32
```

### 5. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The application should now be running locally.

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Starts the development server. |
| `pnpm build` | Builds the application for production. |
| `pnpm start` | Starts the production server. |
| `pnpm lint` | Runs ESLint checks. |

## Legal Disclaimer

LawEase is an informational legal assistance platform intended to help users understand legal issues and identify possible next steps under Indian law.

It does not replace professional legal advice, consultation with a qualified advocate, or representation in court. Users should verify applicable laws and seek professional assistance when necessary.

## Future Scope

Potential areas for further development include:

- More comprehensive legal resource coverage.
- Improved AI-assisted case analysis.
- Enhanced personalization and case history.
- Additional language support.
- Integration with more verified legal aid and government resources.

## Author

**Zayed Ahmed**

B.Tech – Information Technology

- GitHub: [Zayed-Ahmed-dev](https://github.com/Zayed-Ahmed-dev)
- LinkedIn: [Zayed Ahmed](https://www.linkedin.com/in/zayed-ahmed-500252329/)

---

*Built to make legal information more accessible and understandable for everyone.*
