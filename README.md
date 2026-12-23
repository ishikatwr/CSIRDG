# CSIRDG – CSIR-NET Life Sciences Diagnostic Platform

**A diagnostic assessment platform designed to help CSIR-NET Life Sciences aspirants identify knowledge gaps, evaluate their performance and improve their exam preparation.**

🌐 **Live Website:** https://ishikatwr.github.io/CSIRDG/

## About the Project

CSIRDG is a web-based diagnostic platform built to go beyond conventional mock tests.

Rather than focusing only on a final score, the platform analyses a student's performance across different biological topics and diagnostic dimensions to identify areas that need improvement.

The goal is to help students understand not just how they performed, but where they need to focus their preparation.

## Key Features

### 1. Free Diagnostic Assessment
- 25-question diagnostic assessment.
- Question-level time tracking.
- Confidence rating for answers.
- Performance evaluation and scoring.

### 2. Deep Diagnostic Assessment
- Extended 150-question assessment.
- Designed for a more comprehensive understanding of subject-level performance.
- Paid access through manual UPI payment verification.

### 3. Performance Analytics
- Overall score and accuracy.
- Attempted and correct question counts.
- Unit-wise performance breakdown.
- Weak subtopic identification.
- Time and accuracy analysis.
- Potential misconception signals based on confidence and incorrect responses.

### 4. Personalised Study Recommendations
Uses diagnostic results to highlight areas requiring attention and recommend focused revision.

### 5. Authentication and Payment Management
- Student authentication using Supabase.
- Payment request submission and status tracking.
- Admin dashboard for payment verification.
- Controlled access to paid assessments.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Server-side Logic | Supabase Edge Functions |
| Version Control | Git and GitHub |
| Hosting | GitHub Pages |

## Architecture

The application uses a frontend-backend architecture.

- **Frontend:** Handles the user interface, assessments and diagnostic report presentation.
- **Supabase Database:** Stores questions, assessment attempts, responses, payment requests and entitlements.
- **Edge Functions:** Handle assessment creation, answer submission, scoring, diagnostic analysis and payment management.
- **Authentication:** Controls student identity and access.

Sensitive answer keys are maintained separately from the public frontend and processed through server-side functions.

## Project Structure

```text
CSIRDG/
├── index.html
├── app.js
├── auth.js
├── payment-qr.jpeg
└── README.md
```

## Live Deployment

The frontend is hosted using GitHub Pages, while Supabase provides the backend infrastructure.

**Visit:** https://ishikatwr.github.io/CSIRDG/

## Project Objective

To make CSIR-NET Life Sciences preparation more diagnostic, data-driven and personalised by identifying specific learning gaps rather than relying exclusively on conventional test scores.

---

**CSIRDG**  
*Understand your strengths. Identify your gaps. Prepare smarter.*
