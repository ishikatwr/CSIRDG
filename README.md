# CSIRDG --- CSIR-NET Life Sciences Diagnostic

**CSIRDG** is a web-based diagnostic assessment platform for CSIR-NET
Life Sciences. It helps learners understand not only how they perform,
but also where they need to improve through question-level, topic-level
and performance-based analysis.

The platform currently offers a short free diagnostic and a more
comprehensive paid Deep Diagnostic.

------------------------------------------------------------------------

## Live website

**Website:** https://ishikatwr.github.io/CSIRDG/

**Repository:** https://github.com/ishikatwr/CSIRDG

------------------------------------------------------------------------

## Assessments

  Assessment          Questions Access
  ----------------- ----------- --------
  Free Diagnostic            25 Free
  Deep Diagnostic           150 ₹49

### Free Diagnostic

A short assessment designed to provide an initial view of a learner's
preparation and areas that may need attention.

### Deep Diagnostic

A broader assessment designed to provide a more detailed picture of
topic-level performance, strengths, weak areas, reasoning patterns and
problem-solving skills. Access is activated after payment verification.

------------------------------------------------------------------------

## Diagnostic features

-   **Question-level tracking:** Records selected answers, confidence
    ratings and time spent.
-   **Confidence analysis:** Captures how confident learners feel about
    their answers.
-   **Performance summary:** Reports score, accuracy, attempted
    questions and total time.
-   **Weak-area analysis:** Highlights units and subtopics that may need
    further revision.
-   **Speed and accuracy:** Summarises timing-related performance.
-   **Potential misconception signals:** Flags patterns such as
    high-confidence incorrect answers. These are review signals, not
    definitive diagnoses of a learner's misconceptions.
-   **Study recommendations:** Provides suggested next steps based on
    the diagnostic results.
-   **Saved attempts:** Uses Supabase to store attempts and answers for
    authenticated users.
-   **Account access:** Supports account creation and sign-in.
-   **Password reset:** Provides a password-reset flow through Supabase
    Auth.

Diagnostic reports are intended to guide study and revision. They are
not a definitive measure of a learner's ability.

------------------------------------------------------------------------

## Technology stack

  Layer             Technology
  ----------------- -------------------------
  Frontend          HTML, CSS, JavaScript
  Authentication    Supabase Auth
  Database          Supabase Postgres
  Backend logic     Supabase Edge Functions
  Hosting           GitHub Pages
  Version control   Git and GitHub

The frontend is a static website. Authentication, attempt storage,
answer saving, report generation and payment-related operations use
Supabase services.

------------------------------------------------------------------------

## Project structure

The main frontend files are:

``` text
CSIRDG/
├── index.html
├── app.js
├── auth.js
├── payment-qr.jpeg
└── README.md
```

-   `index.html` --- Page structure and interface.
-   `app.js` --- Diagnostic flow, question navigation, answer handling,
    report display, payment interface and admin payment panel.
-   `auth.js` --- Supabase client setup and
    authentication/password-reset behaviour.
-   `payment-qr.jpeg` --- UPI payment QR image used by the payment
    screen.
-   `README.md` --- Project documentation.

Keep `payment-qr.jpeg` in the same folder as `index.html` so the payment
screen can load it.

------------------------------------------------------------------------

## Backend and Edge Functions

The frontend communicates with Supabase Edge Functions for key
diagnostic operations.

  -----------------------------------------------------------------------
  Function                            Purpose
  ----------------------------------- -----------------------------------
  `start-attempt`                     Starts a diagnostic attempt and
                                      returns its questions.

  `save-answer`                       Saves a learner's answer,
                                      confidence rating and time data.

  `submit-attempt`                    Submits an attempt and generates
                                      the diagnostic report.

  `create-payment`                    Records a learner's payment details
                                      for verification.

  `admin-payment-manager`             Allows the authorised administrator
                                      to review and approve or reject
                                      payment requests.
  -----------------------------------------------------------------------

The Deep Diagnostic access check relies on the entitlement and attempt
records maintained by the backend. The frontend must not be treated as
the authority for granting paid access; the backend validates access
when an attempt is started.

------------------------------------------------------------------------

## Payment and access process

Deep Diagnostic access currently uses manual UPI payment verification.

1.  The learner signs in and opens the Deep Diagnostic payment screen.
2.  The learner pays ₹49 using the displayed UPI details.
3.  The learner submits the payer name and UPI transaction reference
    (UTR).
4.  The payment request is marked as pending.
5.  The administrator checks the actual incoming payment and approves or
    rejects the request from the admin panel.
6.  After approval, the learner's Deep Diagnostic entitlement is
    activated.

**A submitted UTR or payment screenshot alone is not proof of receipt.**
The administrator should verify the incoming transaction before
approving access.

The landing page checks the learner's access status and can show the
appropriate next action:

-   **Not approved:** Unlock Deep Diagnostic.
-   **Access active, no completed report:** Start Deep Diagnostic.
-   **Completed attempt with a saved report:** View the Deep Diagnostic
    results.

------------------------------------------------------------------------

## Local development

### Requirements

-   A modern web browser.
-   Visual Studio Code or another code editor.
-   The Live Server extension for VS Code (or another local static web
    server).
-   Access to the configured Supabase project for backend testing.

### Run locally

1.  Clone or download this repository.
2.  Make sure `payment-qr.jpeg` is present in the project folder.
3.  Open the folder in VS Code.
4.  Open `index.html` using Live Server.
5.  The local site will open at an address similar to
    `http://127.0.0.1:5500/`.

Do not open the HTML file directly with a `file://` URL; use a local web
server so browser requests and authentication redirects behave as
expected.

------------------------------------------------------------------------

## Supabase configuration

The frontend is configured to connect to a Supabase project. If you
deploy your own instance, update the Supabase URL and publishable key in
the frontend authentication setup.

For authentication redirects, add the relevant website URLs in
**Supabase Dashboard → Authentication → URL Configuration**:

-   Site URL: `https://ishikatwr.github.io/CSIRDG/`
-   Redirect URLs: include the deployed site URL and the local
    development URL used for testing.

The exact redirect configuration should match the URLs used by your
deployment.

### Security notes

-   The Supabase publishable key is intended for use in a browser, but
    it is not a substitute for database security.
-   Never place a Supabase **service-role key** or other server-side
    secret in frontend JavaScript, HTML, GitHub or any public
    repository.
-   Keep Row Level Security (RLS) enabled and maintain policies that
    restrict user data to its owner.
-   Validate authentication, ownership, payment entitlement and
    administrative permissions on the backend.
-   Restrict administrative actions to the intended administrator
    account and enforce those checks inside the Edge Function.
-   Do not approve payments based only on information submitted by a
    learner.

------------------------------------------------------------------------

## Deployment on GitHub Pages

The project is hosted as a GitHub Pages static site.

To publish changes:

1.  Update the project files locally.
2.  Test the site before publishing.
3.  Commit the changes to the repository's `main` branch.
4.  Push the commit to GitHub.
5.  Confirm that GitHub Pages has completed the deployment.
6.  Open the live website and test the important flows.

In the repository, GitHub Pages should be configured to deploy from the
`main` branch and the repository root if that is the current project
setup.

------------------------------------------------------------------------

## Testing checklist

Before publishing a change, check the following:

-   [ ] The landing page loads without console errors.
-   [ ] A learner can create an account and sign in.
-   [ ] The free diagnostic starts and loads all 25 questions.
-   [ ] An answer cannot be continued without selecting an option and
    confidence level.
-   [ ] Answers can be saved and navigation works.
-   [ ] Submitting an attempt displays the report.
-   [ ] The report displays score, accuracy, weak areas and study
    recommendations.
-   [ ] A learner without an active entitlement sees the payment option.
-   [ ] A pending payment request does not grant Deep Diagnostic access.
-   [ ] An approved learner can start the 150-question Deep Diagnostic.
-   [ ] A completed Deep Diagnostic report can be reopened when
    supported by the saved backend result.
-   [ ] Password-reset links return to the deployed website and allow a
    password update.
-   [ ] The admin payment panel is accessible only to the authorised
    administrator.

------------------------------------------------------------------------

## Support and feedback

For access issues, payment-related queries or suggestions:

-   **WhatsApp:** 8962260961
-   **Email:** ending2030@gmail.com

When reporting a technical issue, include the page or action where it
occurred and a short description of what happened. Do not share your
password, access token or other confidential account information.

------------------------------------------------------------------------

## Project status

CSIRDG is an evolving diagnostic platform. Features, question coverage
and analysis may be refined as the platform develops. Always refer to
the live website for the current user experience.

---

## About, privacy and support pages

The website includes dedicated information pages linked from the landing-page footer:

- `about.html` — About CSIRDG and how the diagnostic platform works.
- `privacy.html` — Information collected, how it is used, service providers and privacy requests.
- `terms.html` — Account responsibilities, permitted use and service terms.
- `refund.html` — Manual UPI verification, payment issues and refund requests.
- `contact.html` — Support and feedback contact details.

These pages are static informational pages. Privacy, terms and refund wording should be reviewed against the operator's actual practices and applicable Indian legal requirements before public launch. The pages do not themselves create automated account deletion or refund processing features.
