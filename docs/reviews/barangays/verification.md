# Barangay data verification

Verified **16 December 2026 (Asia/Manila)** through Parallel against official PSA and Batangas City records. All factual claims introduced by the explorer were checked before opening its PR.

## Population and names: 105 of 105 matched

Primary source: [PSA PSGC — Batangas City](https://psa.gov.ph/classification/psgc/barangays/0401005000). The complete table contains 105 rows and a city total of **358,267**. Each displayed name, population and 10-digit PSGC code was compared programmatically with the complete official extraction. **Zero differences** were found. The aggregate also sums to 358,267; this reconciliation supplements the row checks rather than replacing them.

The census date is **1 July 2024**, confirmed by PSA’s [CALABARZON 2024 POPCEN population workbook](https://psa.gov.ph/system/files/phcd/CALABARZON_0.xlsx). Values are **total population**, not household population. For example Bolbok is 13,260 total population, distinct from 13,258 household population in PSA’s separate household table. Population shares divide each total-population count by 358,267 and round to two decimals. They are census snapshots, not present-day estimates.

PSA’s 105-barangay administrative count is dated **31 July 2025**; that date is distinct from the population reference date. The population-count quiz cites PSA, and the date question explicitly uses the census reference date.

[Preserved complete PSA extraction](psa-2024-extract.md). Parallel acquisition date: 1 December 2026; verified here on 16 December 2026. Its SHA-256 is stored in `data/barangays.json` as `census.extractedTextSha256`. This is a checksum of the preserved extracted text, not a claim about the original webpage bytes.

## Public offices: 9 of 9 matched

Primary source: [City Government of Batangas Citizen’s Charter 2026, 3rd Edition](https://batangascity.gov.ph/web/images/downloads/City-Government-of-Batangas-Citizens-Charter-2026-3rd-Edition.pdf), **List of Offices, printed pp. 1133–1135**. The full third-edition text was retrieved and its complete directory inspected. It has 1,137 numbered pages. All nine selected addresses agree with the address text used by this feature; abbreviated St./Brgy./cor. are expanded for readability without changing locations.

| Barangay        | Office                              | Third-edition page | Verified address                                                                                             |
| --------------- | ----------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------ |
| Barangay 14     | Business Permits & Licensing Office | 1133               | BayMall, 4th Floor, Barangay 14, P. Burgos corner D. Silang, Batangas City                                   |
| Barangay 17     | Office of the City Mayor            | 1133               | Batangas City Hall Complex, P. Burgos Street, Barangay 17, Batangas City                                     |
| Barangay 17     | Civil Registrar                     | 1134               | Batangas City Hall Complex, P. Burgos Street, Barangay 17, Batangas City                                     |
| Barangay 17     | OSCA                                | 1133               | Barangay 17, Batangas City; no building or floor is established                                              |
| Barangay 2      | Human Resource Management           | 1135               | Barangay 2, 2nd Floor, Bagong Pag-asa Building, M.H. Del Pilar Street corner P. Dandan Street, Batangas City |
| Bolbok          | Disaster Risk Reduction Management  | 1134               | Sang Virgen Street, Barangay Bolbok, Batangas City                                                           |
| Bolbok          | Social Welfare & Development        | 1135               | Sang Virgen Street, Barangay Bolbok, Batangas City                                                           |
| Bolbok          | City Agriculturist                  | 1135               | OCVAS, Sang Virgen Street, Barangay Bolbok, Batangas City                                                    |
| Kumintang Ibaba | City Engineer                       | 1134               | Office of the City Engineer, P. Hererra, Barangay Kumintang Ibaba, Batangas City                             |

The Charter’s “P. Hererra” spelling is preserved rather than silently corrected. Office headquarters do not promise where every transaction, inspection or emergency response occurs. Existing qualifications are retained. OSCA’s limited address has no inferred City Hall counter. The social-welfare quiz now links to **third-edition p. 1135**.

The older second-edition source was also retrieved and its directory compared. Its corresponding pages are 1129–1131. **The new feature cites the third edition** and stores an explicit office-to-page map; it does not apply a page offset to unrelated service guides. Existing service records continue to identify their independently reviewed second-edition source.

[Preserved third-edition directory extraction](charter-2026-third-edition-directory.md). Parallel acquisition date: 12 December 2026; verified here on 16 December 2026. SHA-256 of this extracted directory is stored in `officeSource.extractedDirectorySha256`. No raw-PDF checksum is claimed for the third edition because retrieval provided extracted text, not original PDF bytes.

## Scope and checks

Every profile links to the official PSA table. Every selected office links to its exact third-edition directory page. The evidence panel lists the census date, source editions, verification date and coverage limits. The feature contains no inferred boundaries, coordinates, historical stories, barangay captains, commercial endorsements or live population estimates. Unlisted facilities are described as undocumented in this explorer, not nonexistent.

Build validation checks 105 unique IDs/names, safe nonnegative integer counts, the city total, known office IDs, barangay/address agreement and directory page bounds. Browser tests compare the primary PSA extraction row by row, verify its checksum and the directory checksum, and check the citation on every profile and selected office. They also cover the complete desktop/mobile flow, keyboard access, English/Filipino switching, quiz feedback, share fallback, JavaScript-disabled records and accessibility.

Parallel returned source extraction snapshots with acquisition dates; this is verification against those official records, not a promise that no subsequent office relocation has occurred. A future release must recheck the records before claiming newer data.
