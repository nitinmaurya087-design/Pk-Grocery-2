# PK Groceries — Excel Catalogue Integration Report

Source workbook: `/Users/nitinmaurya/Downloads/PK_Groceries_400_Product_Catalogue.xlsx`  
Sheets inspected: `Products` (400 data rows), `Import Guide`, `Antigravity Prompt`

---

## 1. Verified Category Report (19 Original Categories)

All 19 original categories from the `Products` sheet have been extracted, slugified, and ensured in PostgreSQL (`isActive: true`, `isDemo: false`):

| # | Category Name | Slug | Total Excel Rows | Validated Drafts in DB | Review Required |
|---|---|---|---|---|---|
| 1 | Atta, Rice & Flours | `atta-rice-flours` | 30 | 30 | 0 |
| 2 | Pulses & Lentils | `pulses-lentils` | 25 | 25 | 0 |
| 3 | Cooking Oils & Ghee | `cooking-oils-ghee` | 15 | 15 | 0 |
| 4 | Spices & Masalas | `spices-masalas` | 35 | 35 | 0 |
| 5 | Salt, Sugar & Sweeteners | `salt-sugar-sweeteners` | 10 | 0 | 10 |
| 6 | Dairy & Bakery | `dairy-bakery` | 25 | 0 | 25 |
| 7 | Breakfast & Cereals | `breakfast-cereals` | 20 | 0 | 20 |
| 8 | Beverages, Tea & Coffee | `beverages-tea-coffee` | 20 | 0 | 20 |
| 9 | Biscuits, Cookies & Chocolates | `biscuits-cookies-chocolates` | 20 | 0 | 20 |
| 10 | Snacks & Namkeen | `snacks-namkeen` | 25 | 25 | 0 |
| 11 | Instant Foods & Ready to Cook | `instant-foods-ready-to-cook` | 20 | 0 | 20 |
| 12 | Sauces, Spreads & Condiments | `sauces-spreads-condiments` | 20 | 0 | 20 |
| 13 | Dry Fruits & Nuts | `dry-fruits-nuts` | 20 | 20 | 0 |
| 14 | Fresh Produce - Vegetables | `fresh-produce-vegetables` | 30 | 30 | 0 |
| 15 | Fresh Produce - Fruits | `fresh-produce-fruits` | 20 | 20 | 0 |
| 16 | Personal Care & Hygiene | `personal-care-hygiene` | 20 | 0 | 20 |
| 17 | Home Cleaning & Household | `home-cleaning-household` | 20 | 0 | 20 |
| 18 | Pooja & Miscellaneous | `pooja-miscellaneous` | 20 | 0 | 20 |
| 19 | Baby & Pet Essentials | `baby-pet-essentials` | 5 | 0 | 5 |

---

## 2. Product Import Summary

- **Total rows in Excel `Products` sheet:** 400
- **Validated draft products imported to DB (`isActive: false`, `isDemo: false`, `stockQty: 0`):** 200
- **Products held back for owner review:** 200
- **Prices validated & converted to integer paise:** 400 / 400 (all selling prices positive; MRP >= selling price)
- **Published / live Excel products:** 0 (all 200 imported products remain inactive drafts pending owner stock/image verification)
- **Full 400-row audit CSV:** `docs/reports/PK_Groceries_400_Full_Catalogue_Audit.csv`
- **Validated draft CSV:** `docs/templates/PK_Groceries_200_Validated_Draft_Import.csv`
- **Category report CSV:** `docs/reports/PK_Groceries_Category_Report.csv`
- **Missing image CSV:** `docs/reports/PK_Groceries_Missing_Image_Report.csv`
- **Duplicate SKU CSV:** `docs/reports/PK_Groceries_Duplicate_SKU_Report.csv`

---

## 3. Products Requiring Owner Review

- **Count:** 200 products across 11 categories
- **Reason:** `AMBIGUOUS_OR_MALFORMED_PACK_SIZE` (serialized multi-option pack size lists such as `['500 g', '1 kg', ...]` where a single SKU cannot be guessed) + `UNVERIFIED_DYNAMIC_KEYWORD_IMAGE_AND_TLS_UNVERIFIED`
- **Review CSV:** `docs/templates/PK_Groceries_400_Catalogue_Review_Required.csv`

---

## 4. Missing Image Report

- **Embedded images in Excel workbook (`xl/media/`):** 0
- **Unverified dynamic keyword URLs (`loremflickr.com`):** 400 / 400
- **Verified product images attached in DB:** 0 (`imageUrl: null` on all 200 imported draft products; no unverified or random images attached)

---

## 5. Duplicate SKU & Duplicate Product Report

- **Duplicate SKUs detected:** 0
- **Duplicate product names detected:** 0
