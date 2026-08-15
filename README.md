# PSX Valuation Engine — Version 1

This is the first working prototype for a sector-specific PSX investment analysis app.

## What works now

- Banking valuation using P/B, ROE, book-value compounding and dividends
- Bear / Base / Bull scenarios
- 1-year, 5-year and 10-year return calculations
- Maximum entry price for a target 10-year CAGR
- Sector framework selector
- Placeholder frameworks for Oil & Gas, Fertilizer, Technology, Cement and Auto
- Mobile-friendly interface
- PWA manifest so the web app can later be installed like an app

## Important

Version 1 uses editable inputs. It is deliberately NOT claiming live data.

Next stages:
1. Add a proper financial-data ingestion layer.
2. Add historical annual/quarterly database.
3. Add company report extraction and normalization.
4. Add sector-specific valuation models.
5. Add portfolio/DCA/ranking.
6. Package the web app as an Android APK.

## Phone-only deployment path

The simplest free path is:
1. Create a free GitHub account.
2. Create a new public repository.
3. Upload all files in this folder.
4. Enable GitHub Pages.
5. Open the resulting site on Android.
6. Use the browser's "Add to Home screen" option.

Later, we can convert the same web app into an APK.
