# ScamShield AI – Online Scam Detection System

**An AI-powered platform to detect suspicious URLs, messages, emails, and text extracted from images.**

[Live Demo](https://scam-shield-ai-self.vercel.app/) | [GitHub Repository](https://github.com/shivainivalkar01/-ScamShield-AI)

## About the Project

ScamShield AI is a web-based scam detection system designed to help users identify potentially fraudulent and suspicious online content.

It combines Python-based detection logic, Google Gemini AI, and VirusTotal threat intelligence to analyze submitted content and provide risk assessments.

## Key Features

- **URL Scanner:** Analyzes URLs for suspicious patterns and potential threats.
- **Message Scanner:** Detects suspicious language and common scam indicators.
- **Email Scanner:** Analyzes email content for possible phishing attempts.
- **Image Scanner:** Extracts text from uploaded images using OCR and analyzes the extracted content.
- **AI-Powered Analysis:** Uses Google Gemini for additional contextual analysis.
- **Threat Intelligence:** Integrates VirusTotal for URL threat checks.
- **Dashboard:** Displays scan statistics and visual summaries.
- **Scan History:** Provides access to previous scan results.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React.js, TypeScript |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| Threat Intelligence | VirusTotal API |
| Database | SQLite |
| Visualization | Recharts |
| Icons | Lucide React |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## Project Architecture

- Frontend: Next.js application for user interaction and displaying scan results.
- Backend: FastAPI application for processing scan requests.
- Detection: Python-based analysis modules for URLs, messages, emails, and image-extracted text.
- AI: Gemini provides additional contextual analysis.
- Threat Intelligence: VirusTotal helps identify potentially malicious URLs.

## Getting Started

### Prerequisites

- Node.js
- Python
- npm
- Google Gemini API key
- VirusTotal API key

### 1. Clone the Repository

```bash
git clone https://github.com/shivainivalkar01/-ScamShield-AI.git
cd -ScamShield-AI
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder:

```env
GEMINI_API_KEY=your_gemini_api_key
VIRUSTOTAL_API_KEY=your_virustotal_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Add the frontend environment variable in the project's root `.env.local` file:

```env
NEXT_PUBLIC_API_URL=https://scam-shield-kappa-ruddy.vercel.app
```

Never commit actual API keys or secret credentials to GitHub.

### 5. Run the Backend

From the `backend` directory:

```bash
python -m uvicorn main:app --reload
```

### 6. Run the Frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend information |
| GET | `/health` | Backend health check |
| POST | `/scan/url` | Scan a URL |
| POST | `/scan/message` | Scan a message |
| POST | `/scan/email` | Scan an email |
| POST | `/scan/image` | Scan text extracted from an image |
| GET | `/history` | Retrieve scan history |
| DELETE | `/history` | Clear scan history |
| DELETE | `/history/{scan_id}` | Delete a specific scan |

## Disclaimer

ScamShield AI is an educational and awareness tool. Its results are not guaranteed to identify every scam or malicious activity. Always verify suspicious content through trusted sources before taking action.

## Future Enhancements

- Improve scam detection accuracy.
- Add more threat intelligence integrations.
- Enhance reporting and analytics.
- Improve persistent scan history storage.

## Author

**Shivai Nivalkar**

[GitHub](https://github.com/shivainivalkar01)
