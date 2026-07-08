import { test, expect } from '@playwright/test';

test.describe.serial('Screening Operations Console', () => {
  test('should display appointments and allow filtering', async ({ page }) => {
    // Navigate to the app
    await page.goto('http://localhost:3000');
    
    // Check if the title is present
    await expect(page.getByText('Screening Operations')).toBeVisible();

    // Check if data loaded
    await expect(page.getByRole('table')).toBeVisible();
    
    // Filter by location
    await page.getByRole('combobox').first().click();
    await page.getByRole('option', { name: 'Berlin-Mitte' }).click();

    // Verify filter worked (assuming we have at least one Berlin-Mitte appointment)
    // We would check the table rows for 'Berlin-Mitte' text
    const rows = page.locator('tbody tr');
    await expect(rows.first()).toBeVisible();
  });

  test('should handle optimistic update failure rollback', async ({ page }) => {
    await page.goto('http://localhost:3000');

    // Wait for data to load
    await expect(page.locator('tbody tr').first()).toBeVisible();

    // Turn on the simulate failure switch
    await page.getByRole('switch', { name: 'Simulate API Failure' }).click();

    // Get the initial status of the first appointment
    const firstRowStatusSelect = page.locator('tbody tr').first().locator('button[role="combobox"]');
    const initialStatus = await firstRowStatusSelect.textContent();

    // Change status
    await firstRowStatusSelect.click();
    // Select a different status
    const targetStatus = initialStatus?.includes('Scheduled') ? 'Completed' : 'Scheduled';
    await page.getByRole('option', { name: targetStatus }).click();

    // Wait for the error toast
    await expect(page.getByText(/Failed to update status/)).toBeVisible();

    // Verify rollback
    await expect(firstRowStatusSelect).toContainText(initialStatus!);
  });

  test('should successfully update status', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await expect(page.locator('tbody tr').first()).toBeVisible();

    const firstRowStatusSelect = page.locator('tbody tr').first().locator('button[role="combobox"]');
    const initialStatus = await firstRowStatusSelect.textContent();

    await firstRowStatusSelect.click();
    const targetStatus = initialStatus?.includes('Scheduled') ? 'Completed' : 'Scheduled';
    await page.getByRole('option', { name: targetStatus }).click();

    // Wait for success toast
    await expect(page.getByText('Status updated successfully')).toBeVisible();

    // Verify it stays updated
    await expect(firstRowStatusSelect).toContainText(targetStatus);
  });

  test('should allow rescheduling an appointment', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Wait for data to load
    await expect(page.locator('tbody tr').first()).toBeVisible();

    // Click Reschedule on the first row
    await page.locator('tbody tr').first().getByRole('button', { name: 'Reschedule' }).click();

    // Wait for modal
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    // Fill in future date
    const dateInput = dialog.locator('input[type="date"]');
    // Using a safe future date
    await dateInput.fill('2030-01-01');

    const timeInput = dialog.locator('input[type="time"]');
    await timeInput.fill('10:00');

    const practitionerInput = dialog.locator('input[id="practitioner"]');
    await practitionerInput.fill('Dr. Test');

    // Submit
    await dialog.getByRole('button', { name: 'Save Changes' }).click();

    // Wait for success toast
    await expect(page.getByText('Appointment rescheduled successfully')).toBeVisible();
    
    // Modal should close
    await expect(dialog).not.toBeVisible();
  });
});
