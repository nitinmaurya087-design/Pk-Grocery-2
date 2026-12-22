import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';
import {
  validateExcelCatalogueRows,
  type RawExcelProductRow,
} from './excel-catalogue-validator';

const DEFAULT_XLSX_PATH = '/Users/nitinmaurya/Downloads/PK_Groceries_400_Product_Catalogue.xlsx';

function readExcelProductsViaPython(xlsxPath: string): RawExcelProductRow[] {
  const pyScript = `
import json, sys, zipfile, xml.etree.ElementTree as ET
with zipfile.ZipFile(sys.argv[1]) as z:
    ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    sst = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('.//m:si', ns):
            sst.append(''.join(t.text or '' for t in si.findall('.//m:t', ns)))
    def col_idx(ref):
        col = ''.join(c for c in ref if c.isalpha())
        n = 0
        for c in col: n = n * 26 + ord(c) - 64
        return n - 1
    root = ET.fromstring(z.read('xl/worksheets/sheet1.xml'))
    rows = []
    for row in root.findall('.//m:row', ns):
        vals = {}
        for c in row.findall('m:c', ns):
            t = c.attrib.get('t')
            v = c.find('m:v', ns)
            is_el = c.find('m:is', ns)
            val = ''
            if t == 's' and v is not None: val = sst[int(v.text)]
            elif t == 'inlineStr' and is_el is not None: val = ''.join(x.text or '' for x in is_el.findall('.//m:t', ns))
            elif v is not None and v.text is not None: val = v.text
            vals[col_idx(c.attrib['r'])] = val
        if vals:
            mx = max(vals) + 1
            rows.append([vals.get(i, '') for i in range(mx)])
    out = []
    for r in rows[1:]:
        r = r + [''] * (12 - len(r))
        out.append({
            'sku': r[0], 'name': r[1], 'category': r[2], 'brand': r[3],
            'rawUnitPackSize': r[4], 'sellingPriceInr': r[5], 'mrpInr': r[6],
            'openingStock': r[7], 'description': r[8], 'imageUrl': r[9],
            'imageUrlType': r[10], 'active': r[11],
        })
    print(json.dumps(out))
`;
  const stdout = execFileSync('python3', ['-c', pyScript, xlsxPath], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  return JSON.parse(stdout) as RawExcelProductRow[];
}

function csvCell(value: string | number | boolean | null): string {
  const s = value === null ? '' : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function assertLocalDatabaseUrl(url: string | undefined): string {
  if (!url) throw new Error('DATABASE_URL is required.');
  const parsed = new URL(url);
  if (!['localhost', '127.0.0.1'].includes(parsed.hostname)) {
    throw new Error(
      `Refusing to run Excel import against non-local database host "${parsed.hostname}".`,
    );
  }
  return url;
}

async function main() {
  const args = process.argv.slice(2);
  const commit = args.includes('--commit');
  const fileArgIndex = args.indexOf('--file');
  const xlsxPath = fileArgIndex >= 0 && args[fileArgIndex + 1] ? args[fileArgIndex + 1]! : DEFAULT_XLSX_PATH;

  const rawRows = readExcelProductsViaPython(xlsxPath);
  const summary = validateExcelCatalogueRows(rawRows);

  const repoRoot = path.resolve(__dirname, '../../..');
  const validatedCsvPath = path.join(
    repoRoot,
    'docs/templates/PK_Groceries_200_Validated_Draft_Import.csv',
  );
  const reviewCsvPath = path.join(
    repoRoot,
    'docs/templates/PK_Groceries_400_Catalogue_Review_Required.csv',
  );

  const validHeader =
    'name,sku,categorySlug,brand,description,pricePaise,stockQty,unitLabel,imageUrl,isActive,lowStockAt,isDemo';
  const validLines = [
    validHeader,
    ...summary.validProducts.map((p) =>
      [
        p.name,
        p.sku,
        p.categorySlug,
        p.brand ?? '',
        p.description,
        p.pricePaise,
        0,
        p.unitLabel,
        '',
        false,
        5,
        false,
      ]
        .map(csvCell)
        .join(','),
    ),
  ];
  writeFileSync(validatedCsvPath, `${validLines.join('\n')}\n`, 'utf8');

  const reviewHeader = 'sku,name,category,brand,rawUnitPackSize,sellingPriceInr,mrpInr,reviewReasons';
  const reviewLines = [
    reviewHeader,
    ...summary.reviewRows.map((r) =>
      [
        r.sku,
        r.name,
        r.categoryName,
        r.brand,
        r.rawUnitPackSize,
        r.sellingPriceInr,
        r.mrpInr,
        r.reasons.join('; '),
      ]
        .map(csvCell)
        .join(','),
    ),
  ];
  writeFileSync(reviewCsvPath, `${reviewLines.join('\n')}\n`, 'utf8');

  console.log(
    JSON.stringify(
      {
        mode: commit ? 'commit' : 'dry-run',
        totalRows: rawRows.length,
        validatedReadyCount: summary.validProducts.length,
        awaitingReviewCount: summary.reviewRows.length,
        duplicateSkusCount: summary.duplicateSkus.length,
        imageUrlWarningsCount: summary.imageUrlWarnings,
        validatedCsvPath,
        reviewCsvPath,
      },
      null,
      2,
    ),
  );

  if (!commit) return;

  assertLocalDatabaseUrl(process.env.DATABASE_URL);
  const prisma = new PrismaClient();
  try {
    let createdCount = 0;
    let updatedCount = 0;
    const categoryNames = [...new Set(summary.validProducts.map((p) => p.categoryName))];
    const categoryMap = new Map<string, string>();
    for (const [idx, catName] of categoryNames.entries()) {
      const slug = summary.validProducts.find((p) => p.categoryName === catName)!.categorySlug;
      const cat = await prisma.category.upsert({
        where: { slug },
        update: {},
        create: {
          name: catName,
          slug,
          isActive: true,
          isDemo: false,
          sortOrder: 100 + idx,
        },
        select: { id: true, slug: true },
      });
      categoryMap.set(cat.slug, cat.id);
    }

    for (const item of summary.validProducts) {
      const existing = await prisma.product.findUnique({
        where: { sku: item.sku },
        select: { id: true },
      });
      const slug = `${item.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}-${item.sku.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      if (existing) {
        await prisma.product.update({
          where: { id: existing.id },
          data: {
            categoryId: categoryMap.get(item.categorySlug)!,
            name: item.name,
            brand: item.brand,
            description: item.description,
            unitLabel: item.unitLabel,
            pricePaise: item.pricePaise,
            comparePaise: item.comparePaise,
            isActive: false,
            isDemo: false,
          },
        });
        updatedCount++;
      } else {
        await prisma.product.create({
          data: {
            categoryId: categoryMap.get(item.categorySlug)!,
            name: item.name,
            sku: item.sku,
            slug,
            brand: item.brand,
            description: item.description,
            unitLabel: item.unitLabel,
            pricePaise: item.pricePaise,
            comparePaise: item.comparePaise,
            stockQty: 0,
            imageUrl: null,
            isActive: false,
            isDemo: false,
          },
        });
        createdCount++;
      }
    }

    console.log(
      JSON.stringify(
        {
          dbCommitResult: {
            categoriesEnsured: categoryMap.size,
            createdCount,
            updatedCount,
            skippedForReview: summary.reviewRows.length,
          },
        },
        null,
        2,
      ),
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
