import assert from 'node:assert/strict';
import test from 'node:test';
import {
  cleanProductDescription,
  resolveUnambiguousPackSize,
  validateExcelCatalogueRows,
  type RawExcelProductRow,
} from './excel-catalogue-validator';

test('resolveUnambiguousPackSize accepts uniform list and rejects mixed list', () => {
  assert.equal(resolveUnambiguousPackSize("['1 kg', '1 kg', '1 kg']"), '1 kg');
  assert.equal(resolveUnambiguousPackSize("['1 kg', '500 g', '1 kg']"), null);
  assert.equal(resolveUnambiguousPackSize('500 g'), '500 g');
});

test('validateExcelCatalogueRows cleans descriptions, forces draft/zero-stock, and flags mixed rows', () => {
  const rows: RawExcelProductRow[] = [
    {
      sku: 'PKG-0001',
      name: 'Whole Wheat Atta',
      category: 'Atta, Rice & Flours',
      brand: 'Generic',
      rawUnitPackSize: "['1 kg', '1 kg']",
      sellingPriceInr: '48',
      mrpInr: '52',
      openingStock: '20',
      description: "Whole Wheat Atta - ['1 kg', '1 kg']. Quality grocery product.",
      imageUrl: 'https://loremflickr.com/640/640/whole-wheat-atta,grocery?lock=1',
      imageUrlType: 'Dynamic',
      active: 'YES',
    },
    {
      sku: 'PKG-0106',
      name: 'Iodised Salt',
      category: 'Salt, Sugar & Sweeteners',
      brand: 'Generic',
      rawUnitPackSize: "['1 kg', '500 g']",
      sellingPriceInr: '22',
      mrpInr: '24',
      openingStock: '20',
      description: "Iodised Salt - ['1 kg', '500 g'].",
      imageUrl: 'https://loremflickr.com/640/640/iodised-salt,grocery?lock=106',
      imageUrlType: 'Dynamic',
      active: 'YES',
    },
  ];

  const result = validateExcelCatalogueRows(rows);
  assert.equal(result.validProducts.length, 1);
  assert.equal(result.reviewRows.length, 1);
  assert.equal(result.duplicateSkus.length, 0);
  assert.equal(result.imageUrlWarnings, 2);

  const valid = result.validProducts[0]!;
  assert.equal(valid.unitLabel, '1 kg');
  assert.equal(valid.pricePaise, 4800);
  assert.equal(valid.comparePaise, 5200);
  assert.equal(valid.stockQty, 0);
  assert.equal(valid.isActive, false);
  assert.equal(valid.isDemo, false);
  assert.equal(valid.imageUrl, null);
  assert.equal(valid.description, cleanProductDescription('Whole Wheat Atta'));
  assert.deepEqual(result.reviewRows[0]?.reasons, ['AMBIGUOUS_OR_MALFORMED_PACK_SIZE']);
});
