# Treadmill Lab API-first evidence — 2026-09-03

Collection time: 2026-09-03T02:24:28Z

Source: read-only `portfolio_collector --site treadmill-lab --dry-run` plus a read-only Search Console breakdown for the click date.

## Current verified data

- Production: HTTP 200; canonical `https://treadmilllab.com`; title and H1 unchanged; GA Measurement ID `G-N8299S9GXJ`; sitemap has 9 URLs.
- GSC latest final date: 2026-08-31.
- GSC final window: 2026-08-25 through 2026-08-31.
- GSC total: 762 impressions, 1 click, 0.1312% CTR, average position 57.8504.
- Ranked pages: 8 pages returned by the page dimension. This is a ranking observation, not an indexing count.
- Sitemap API: SUBMITTED 9, `indexed=0` in the sitemap response. That field is not used as a precise Page Indexing count because eight pages have Search impressions.
- GA4 Organic Search: API status VERIFIED with `metrics={}` for 2026-08-06 through 2026-09-02. This means no Organic Search rows were returned; it is not proof that all GA4 collection is broken or that total traffic is zero.
- Creem: NOT_APPLICABLE.

## First organic click reconciliation

- Click date: 2026-08-30.
- Landing page: `https://treadmilllab.com/treadmill-incline-calculator`.
- On that date the landing page had 16 impressions, 1 click, 6.25% CTR, and average position 58.625.
- The query is **UNVERIFIED**. GSC returned no clicked row for `query + page` or `date + query + page`, while the `date + page` breakdown returned the click. This is consistent with query privacy/anonymization; no visible zero-click query may be substituted for the hidden clicked query.
- In the full 2026-08-25 through 2026-08-31 window, the incline page had 144 impressions, 1 click, 0.6944% CTR, and average position 58.0417.

## Change from the prior comparable final window

Prior final window (2026-08-24 through 2026-08-30): 747 impressions, 1 click, 0.1339% CTR, average position 56.5087.

Current final window (2026-08-25 through 2026-08-31): 762 impressions, 1 click, 0.1312% CTR, average position 57.8504.

- Impressions: +15 (+2.01%).
- Clicks: no change (1).
- CTR: -0.00265 percentage points.
- Average position: 1.3417 positions worse. This one-window movement is directional only and does not justify a site change.

## Day-30 reconciliation prepared for 2026-09-10

Re-run the same final-data query and answer only these two questions:

1. Click reproduction: did the 2026-08-30 click remain, and did any later organic click appear on the same or another page?
2. Query intent: is any clicked query exposed? If it remains privacy-hidden, report it as UNVERIFIED and use only the verified landing-page job (incline calculation) as the intent family, not an invented keyword.

Freeze remains in force through this reconciliation: no Title, H1, URL, body, or deployment change. GA4 empty Organic Search rows are not growth evidence.
