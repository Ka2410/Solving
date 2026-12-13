# Old Rent Calculator — حاسبة الإيجار القديم

احسب أجرة الإيجار القديم الجديدة وفروقها وأقساطها وإيصال الشهر. Rent, back-differences and receipts under Egypt's Law 164 of 2025.

**[Open the app](https://ka2410.github.io/Solving/projects/old-rent/)**

## Rules applied (checked 2026-12-13, secondary sources)

- Residential: premium 20x (min 1000), middle 10x (min 400), economic 10x (min 250). Non-residential for natural persons: 5x.
- Back-differences are paid over as many months as they cover. 15% yearly increase, first on 2026-09-01. Contracts end after 7 years (residential) or 5 (non-residential).

Sources: [law text reproduction](https://mohamedhamadlaw.com/%D9%82%D8%A7%D9%86%D9%88%D9%86-%D8%B1%D9%82%D9%85-164-%D9%84%D8%B3%D9%86%D8%A9-2025-%D8%A8%D8%B4%D8%A3%D9%86-%D8%A8%D8%B9%D8%B6-%D8%A7%D9%84%D8%A3%D8%AD%D9%83%D8%A7%D9%85-%D8%A7%D9%84%D9%85%D8%AA), [first increase](https://www.parlmany.com/News/2/614249/), [differences](https://www.youm7.com/story/2026/1/28/7284804). The Official Gazette text was not read.

## Limits

Not legal advice. Assumes monthly rent from September 2025 and compounding increases. Governorate decisions and court rulings may change what applies. [MasrPocket](https://masrpocket.com/egypt-old-rent-calculator/) also offers a calculator.

## Test

`node --test projects/old-rent/tests/*.test.js`
