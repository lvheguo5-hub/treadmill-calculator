# Treadmill Lab backlink preparation

Status: DRAFT_ONLY

Campaign: `treadmill-lab-backlinks-2026-09`

GoFei review: `TREADMILL-2026-09-03-A2`

## Business state

- First authorization candidate batch contains exactly two GO channels.
- Running Shoes Guru is CHECK and blocked from submission.
- Marathon Handbook is STOP and excluded from submission.
- No active authorization exists. No login, account creation, email, form, comment, post, or submission occurred.
- Product freeze remains in force: no Title, H1, URL, body, or deployment changes.

## Exact first batch awaiting one-time approval

### Priority 1 — strength-running-treadmill-resource

- Recipient: `support@strengthrunning.com`
- Recipient route: `https://strengthrunning.com/contact/`
- Target article: `https://strengthrunning.com/2016/08/3-workouts-to-boost-your-speed-when-youre-stuck-on-the-treadmill/`
- Landing page: `https://treadmilllab.com/treadmill-pace-calculator`
- Draft: `drafts/strength-running-treadmill-resource.md`
- Draft SHA-256: `2f02f93b3d4dceb5798c1a86a01d80e617166c6c103832c7b6fd7c381034a5b0`

### Priority 2 — rfc-treadmill-pace-resource

- Recipient: `relentlessforwardcommotion@gmail.com`
- Recipient route: `https://relentlessforwardcommotion.com/contact/`
- Target article: `https://relentlessforwardcommotion.com/treadmill-pace-chart/`
- Landing page: `https://treadmilllab.com/treadmill-incline-calculator`
- Draft: `drafts/rfc-treadmill-pace-resource.md`
- Draft SHA-256: `66316dc5be048f7405b50f767092bf60c0d090a77b1a469942a590560792813c`

Batch manifest: `draft-pack.md`

Batch SHA-256: `08da7d9781d59d3453e6986703a6260b0d880e934d0402ec999fe5c3d4a1f72b`

## Held or excluded

- `running-shoes-guru-incline-resource`: `BLOCKED` from `DRAFT_READY` under CHECK. Next permissible action is only a fresh read-only maintenance check of the target article; no submission.
- `marathon-handbook-pace-resource`: `BLOCKED` from `DRAFT_READY` under STOP, with priority `excluded`. No submission.

GoFei evidence is recorded at `evidence/gofei-2026-09-03-A2.md`.

## Sender identity required before execution

Central approval must provide or confirm all three fields:

1. truthful real-person From display name, formatted as `Real Name (Treadmill Lab)`;
2. reply-capable From email controlled by that person;
3. confirmation that the person truthfully operates Treadmill Lab.

Approval must name the two channel IDs and their exact per-channel hashes. It may authorize only one email to each listed recipient. A brand-only or invented identity is not acceptable.

Payment, reciprocal-link demands, CAPTCHA, OTP, changed contact rules, or any copy change are stop conditions.

## Validation

Run:

`python3 /Users/dazhilv/Downloads/web出海工作区/web-chuhai-ops/scripts/validate-backlink-operations.py /Users/dazhilv/Downloads/web出海工作区/treadmill-calculator`
