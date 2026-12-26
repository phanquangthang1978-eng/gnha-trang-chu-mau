const { test, expect } = require('@playwright/test');

test.describe('V11 Fixes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:8080/kho-ban-do-quy-hoach-63-tinh.html');
    await page.waitForSelector('#provinceSelect', { timeout: 10000 });
    
    // Expose the global data on window for testing
    await page.evaluate(() => {
      window.test_PROVINCE_CODE_TO_2TIER_SLUG = PROVINCE_CODE_TO_2TIER_SLUG;
      window.test_GNHA_2TIER_DATA = GNHA_2TIER_DATA;
    });
  });

  test('Province code 74 (Bình Dương) maps to ho-chi-minh', async ({ page }) => {
    const result = await page.evaluate(() => {
      return window.test_PROVINCE_CODE_TO_2TIER_SLUG['74'];
    });
    
    console.log('Province 74 maps to:', result);
    expect(result).toBe('ho-chi-minh');
  });

  test('All 63 province codes have valid mappings', async ({ page }) => {
    const result = await page.evaluate(() => {
      const mapping = window.test_PROVINCE_CODE_TO_2TIER_SLUG;
      const data = window.test_GNHA_2TIER_DATA;
      
      // Get list of valid 34 province slugs
      const validSlugs = new Set(data.map(p => p[0]));
      
      // Check all mappings
      const errors = [];
      let total = 0;
      for (const [code, slug] of Object.entries(mapping)) {
        total++;
        if (!validSlugs.has(slug)) {
          errors.push(`Code ${code} maps to '${slug}' which is not in 34 provinces`);
        }
      }
      
      return { total, errors, validCount: validSlugs.size };
    });
    
    console.log(`Checked ${result.total} province codes`);
    console.log(`Valid 34 province slugs: ${result.validCount}`);
    
    if (result.errors.length > 0) {
      console.log('Errors:', result.errors);
    }
    
    expect(result.errors).toHaveLength(0);
    expect(result.total).toBeGreaterThanOrEqual(63);
  });

  test('All ward names have no mojibake (U+FFFD)', async ({ page }) => {
    const wardNames = await page.evaluate(() => {
      const names = [];
      if (window.test_GNHA_2TIER_DATA) {
        window.test_GNHA_2TIER_DATA.forEach(province => {
          province[2].forEach(ward => {
            names.push(ward[1]);
          });
        });
      }
      return names;
    });
    
    console.log(`Checking ${wardNames.length} ward names for mojibake...`);
    
    // Check for U+FFFD
    const mojibake = wardNames.filter(name => name.includes('\uFFFD'));
    
    console.log('Mojibake entries:', mojibake.length);
    if (mojibake.length > 0) {
      console.log('Found:', mojibake);
    }
    
    expect(mojibake).toHaveLength(0);
    expect(wardNames.length).toBeGreaterThan(0); // Ensure data loaded
  });

  test('3 fixed ward names are correct', async ({ page }) => {
    const result = await page.evaluate(() => {
      const data = window.test_GNHA_2TIER_DATA;
      const toFind = ['da-huoai-2', 'chieng-khoong', 'binh-thuy'];
      const found = {};
      
      data.forEach(province => {
        province[2].forEach(ward => {
          if (toFind.includes(ward[0])) {
            found[ward[0]] = ward[1];
          }
        });
      });
      
      return found;
    });
    
    console.log('Fixed ward names:', result);
    
    expect(result['da-huoai-2']).toBe('Xã Đạ Huoai 2');
    expect(result['chieng-khoong']).toBe('Xã Chiềng Khoong');
    expect(result['binh-thuy']).toBe('Phường Bình Thủy');
  });

  test('Quick chips work in 3-tier mode', async ({ page }) => {
    const mode3Btn = page.locator('button.mode-pill[data-mode="3tier"]');
    await mode3Btn.click();
    
    await page.waitForSelector('#quickChips3Tier', { visible: true });
    
    // Click Bình Dương chip (province 74)
    const chip = page.locator('#quickChips3Tier button[data-province="74"]');
    await chip.click();
    
    // Province should be selected
    const provinceSelect = page.locator('#provinceSelect');
    const value = await provinceSelect.inputValue();
    
    expect(value).toBe('74');
    console.log('Selected province code:', value);
  });

  test('Quick chips work in 2-tier mode', async ({ page }) => {
    const mode2Btn = page.locator('button.mode-pill[data-mode="2tier"]');
    await mode2Btn.click();
    
    await page.waitForSelector('#quickChips2Tier', { visible: true });
    
    // Click TP.HCM chip
    const chip = page.locator('#quickChips2Tier button[data-slug="ho-chi-minh"]');
    await chip.click();
    
    // Province should be selected
    const provinceSelect = page.locator('#provinceSelect2');
    const value = await provinceSelect.inputValue();
    
    expect(value).toBe('ho-chi-minh');
    console.log('Selected province slug:', value);
  });

  test('HTTP 200 for ho-chi-minh URL', async ({ page }) => {
    const response = await page.request.get('https://gnha.vn/kho-ban-do-quy-hoach/ho-chi-minh');
    expect(response.status()).toBe(200);
  });

  test('HTTP 404 for binh-duong URL (confirms it no longer exists)', async ({ page }) => {
    const response = await page.request.get('https://gnha.vn/kho-ban-do-quy-hoach/binh-duong');
    // binh-duong should NOT exist on gnha.vn (404)
    expect(response.status()).toBe(404);
  });
});
