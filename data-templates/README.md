# Listing templates

Templates: `jobs.csv`, `courses.csv`, `scholarships.csv`, `tenders.csv`, `events.csv`.

Use these CSV files to add many listings at once in Supabase
(Table Editor > choose the table > Insert > Import data from CSV).

- Keep the header row exactly as it is.
- Delete the example row before importing.
- `category` in jobs.csv must be one of:
  `renewable-energy`, `green-construction`, `rmg-sustainability`,
  `esg-green-finance`, `climate-smart-agriculture`, `ngo-development`
- `experience_level` in jobs.csv: `Entry`, `Mid` or `Senior` (or leave empty).
- `is_online` in events.csv: `true` or `false`.
- Dates are `YYYY-MM-DD` (for example `2027-01-31`). Leave empty if there's no deadline.
- `apply_url` must be a full link starting with `https://`.

You can keep the master listings sheet in Google Sheets with these same columns,
then use File > Download > CSV to import.
