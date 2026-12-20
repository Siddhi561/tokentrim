## Saving, privacy and sharing
- The browser never talks to the database. `/api/report` checks the request, recalculates the savings from the workload (it never trusts numbers from the browser), then inserts one row into `reports` and one into `leads`.
- `reports` holds the workload and savings and is the only table the public page and share image read. `leads` holds email, company, role and flags, and no public code queries it.
- Row security is on for both tables with no policies, so browser keys read nothing. Only the server's secret key has been granted access (select, insert, update, delete).
- The report is saved first. The email is sent afterwards, and a failure is reported separately so it never loses a report.
- Public pages recalculate from the stored workload using current prices, so an old link can show a different number later. A fix would be to store a price version with each report.
- The share image is generated on the server (1,200 by 630) from the same text helper that writes the page title and link card.
- Price-drop alerts and call booking are stored as flags only. Nothing is sent yet.