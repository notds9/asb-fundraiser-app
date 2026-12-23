# ASB Fundraiser Manager

A web app that helps a high school student government (ASB) review club fundraiser requests in one place.

Before this, requests were handled through paperwork. Now each one is logged in a Google Sheet, and the ASB vice president can approve it, deny it, or ask for changes from a dashboard. The club's president and advisor get an email with the decision.

**Real use:** ASB used it for one quarter to handle 20 fundraiser requests.

![Dashboard listing fundraiser requests with their status](docs/dashboard.png)

*Screenshots use made-up data.*

## What it does

- **Dashboard:** see every request, with counts by status, search, and filters.
- **Three decisions:** approve, deny, or request a revision. Revisions require a note explaining what to change.
- **Email updates:** preview the message, add an optional personal note to an approval or denial, and send it to the club president and advisor.
- **Contact auto-fill:** looks up a club's president and advisor from a directory tab in the same spreadsheet.
- **Manual entry:** add requests that arrive on a paper form.
- **Password login:** the dashboard and its data sit behind a shared password.

<details>
<summary>See the review page</summary>

![Review page with request details, contact information, and decision buttons](docs/request.png)

</details>

## How it works

```
Google Sheet  <-->  Next.js app  -->  Gmail
(database)          (dashboard + API)  (decision emails)
```

Google Sheets is the database, so ASB can still open and edit its records in a spreadsheet it already knows. That keeps the app easy to hand to the next vice president, but it wouldn't suit large amounts of data or many people editing at once.

| Part | Where to look |
| --- | --- |
| Reading and writing the spreadsheet | `src/lib/google-sheets.ts` |
| Email sending and templates | `src/lib/email.ts`, `src/lib/email-templates.ts` |
| Login and route protection | `src/lib/auth.ts`, `src/lib/auth-verify.ts`, `src/proxy.ts` |
| Pages and API routes | `src/app/` |

**Built with:** TypeScript, Next.js, React, Tailwind CSS, the Google Sheets API, and Nodemailer. Deployed on Vercel.

## My role

I was the only developer. I designed the system and directed [Claude Code](https://www.claude.com/product/claude-code), which wrote the code.

## Run it yourself

You need Node.js 20.9 or newer, a Google Cloud service account with the Sheets API enabled, and a Gmail account with an app password.

1. Install the packages:

   ```bash
   npm install
   ```

2. Create a Google Sheet with a header row and two tabs, then share it with the service account's email as an editor.

   - **Requests tab, columns A to R:** Meeting Date, Status, Submission Date, Organization, Proposed Activity, Event Location, Event Date, Start Time, End Time, Proposed Amount Raised, Anticipated Expenses, ASB Representatives, Notes, Email Sent, Contact Name, Contact Email, Advisor Name, Advisor Email
   - **Club directory tab, columns A to F:** Status, Organization, Advisor, Advisor Email, President, President Email

3. Create a `.env.local` file. Never commit it.

   | Variable | What it is |
   | --- | --- |
   | `GOOGLE_CREDENTIALS` | The service account's JSON key, on one line |
   | `GOOGLE_SHEETS_ID` | The ID in the spreadsheet's URL |
   | `GOOGLE_SHEET_NAME` | Name of the requests tab |
   | `CLUB_DIRECTORY_SHEET_NAME` | Name of the club directory tab |
   | `GMAIL_USER` | Gmail address that sends the emails |
   | `GMAIL_APP_PASSWORD` | App password for that Gmail account |
   | `VP_NAME` | Name used to sign the emails |
   | `AUTH_PASSWORD` | Password for the dashboard |
   | `AUTH_SECRET` | Long random string used to sign login sessions |

4. Start the app and open [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```
