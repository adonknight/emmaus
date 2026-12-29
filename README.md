# Emmaus — Beyond the Readings

Emmaus looks first for the Canadian Lectionary from Living with Christ. The small source line below the passages opens the original page. Use the button beside it to change the entire day. If you see **Universalis · JB**, the readings are from Universalis. JB means Jerusalem Bible. Universalis provides its own psalm translation.

## Preview privately on Windows

1. Extract the whole ZIP. Keep the files and subfolders together.
2. With an internet connection, double-click **Preview.cmd**. It tries today, tomorrow and next Sunday using Toronto dates, then opens a local copy in your browser. The temporary folder is separate from your project. Each run prepares a new copy.
3. Check the source line. Expand a passage, switch to **Use Universalis**, then tap **Try Canadian text**. The open passage and your Lectio answers stay in place. A manual selection lasts only for that date in the current session.

The launcher prefers PowerShell 7 and otherwise tries Windows PowerShell. If scripts are disabled, use a computer where PowerShell 7 scripts are allowed. In a PowerShell 7 terminal opened in the extracted folder you can also preview specific dates, for example the Sunday of the Holy Family, Holy Innocents and the following Tuesday.

```powershell
./tools/CanadianReadings.ps1 -Preview -Date '2026-12-27','2026-12-28','2026-12-29'
```

Select the corresponding date in Emmaus. Each date needs to be available on the publisher’s site. Run the preview again to check a new day. You can also open **index.html** directly to see the app. Direct browser access to another site may be blocked, so the prepared preview is the best test of Canadian readings.

## How the sources work

- The dated [Living with Christ page](https://readings.livingwithchrist.ca/daily-texts/reading/2026-12-29) links to a separate page for each complete reading. The reader follows the day's links for the first reading, psalm, second reading when listed and Gospel. It extracts plain text and paragraph breaks from the reading area. It checks the date, headings, order, body and agreement between pages.
- The preview and the scheduled build write complete dates to `canadian-days.js`. The copy in the ZIP is deliberately empty. No passage text is committed by the workflow. A published Pages build makes the generated file public.
- The app checks prepared dates, then tries the publisher directly when needed. If browser access fails, pages are missing or the set cannot be matched to the calendar, the app requests that day from Universalis. Exceptional liturgies with unusual lists can trigger this fallback. If neither source works, use **Retry** or open either source directly. Incomplete Universalis results are flagged.
- The Canadian references drive the chapter buttons and playlist. A switch refreshes the passages and links together. If the other source fails, an existing complete set stays visible.
- The local calendar runs from November 29, 2026 through December 31, 2027. Parish options may differ. Outside that range, open the dated source links.

## Publish when ready

The optional workflow collects readings during a GitHub Pages build, so the Canadian default can work even if the publisher blocks direct browser requests. A normal static upload alone does not run the collector.

1. Put the extracted contents at the root of the repository on its default branch. Include **.github/workflows/reading-pages.yml**, **tools/CanadianReadings.ps1**, the icons folder and all app files. Keep any existing custom domain configuration. Check that the workflow appears under **Actions**.
2. In **Settings → Pages → Build and deployment**, choose **GitHub Actions**. Review the [GitHub Pages configuration guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) if you already use a different deployment.
3. In **Settings → Secrets and variables → Actions → Variables**, create the repository variable `EMMAUS_CANADIAN_READINGS` with value `true` when you are ready to publish. Until then the included deployment job skips its work. Any existing publishing workflow is independent of this switch.
4. Under **Actions → Canadian readings and Emmaus Pages**, select **Run workflow** on your default branch. Check **Fetch and verify Canadian readings** for each date's count or warning. Reopen the site and check the source line.

The workflow also runs on pushes to main when it is the default branch and on a four-times-daily UTC schedule. Its output is the static app plus the prepared dates. It does not put the scripts or your preview folder in the published site. The workflow uses no external API key.

## Phone and chapter checks

- Install the hosted HTTPS version using **Share → Add to Home Screen** in Safari or **Install app** in Chrome. For an older installed copy use **More → Add to Home Screen → Check for updates** and reopen.
- **Explore chapter in context** opens Sacred Scripture with **Read this chapter** expanded. **Through the Eyes of the Fathers** follows Haydock. Historical Christian Faith links use a text fragment to jump to **Commentaries**. Browsers that ignore text fragments can open at the top.
- The playlist and **Listen (Voice Only)** use NRSVCE chapter recordings. **Listen (Dramatized)** uses NAB for Tobit, Judith, Esther, Wisdom, Sirach, Baruch, Daniel and both Maccabees. The other 64 books use NRSVCE. Sunday preview omits podcasts.
- The offline shell includes the calendar, chapter navigation and Lectio. A previously cached Canadian day can appear if its date matches. New readings, Universalis, podcasts and external study links need internet. Optional prayer answers stay in memory until finishing, changing dates or reloading.
