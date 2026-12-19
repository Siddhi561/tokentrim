# Metrics

## North Star: qualified reports per month
A qualified report is a completed report that shows over $1,000 a month in savings and has a work email attached. People use this tool a few times a year, so daily active users would mislead. This metric counts the one thing Meterline sells against: teams with a large, inefficient bill who have identified themselves.

## Three input metrics
1. **Report completion rate:** visitors who reach a results page. Falls if the form is confusing or the AI intake fails.
2. **Email capture rate:** reports where the visitor saves with an email. Falls if the results are not trusted or the ask comes too early.
3. **Share-loop rate:** new visitors arriving from a shared report link, per report created. This is the growth loop, so it shows whether the tool spreads without my effort.

## What I would instrument first
Anonymous events only, with no personal data in analytics: page visit, intake used, intake succeeded or fell back to the manual form, report created (with a savings band, not exact numbers), email submitted, call button clicked, and a shared report opened by a visitor who is not the creator.

Add one more on day one: how often the AI helper hits its daily cap. The free quota is small, so I need to know early if it blocks real users.

## What number would change my direction
- **Under 15% of reports show savings over $1,000 a month after 500 reports:** the audience is wrong. I would target larger spenders instead of improving the tool.
- **Email capture under 5% after 300 reports:** the email step is the problem. I would try showing more of the report first.
- **AI fallback rate over 30%:** the intake is hurting more than helping. I would improve the prompt or the quota before sending more traffic.
- **Fewer than 0.1 shared-link visits per report:** the share loop isn't working, and I would redesign the preview image and the share prompt before anything else.