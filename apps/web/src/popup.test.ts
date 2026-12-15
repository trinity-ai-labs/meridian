import { describe, expect, it } from 'vitest';

describe('popup entry', () => {
  it('mounts a working converter', async () => {
    document.body.innerHTML = '<main><div id="converter"></div></main>';
    await import('./popup');
    const input = document.querySelector('input') as HTMLInputElement;
    expect(document.querySelector(`label[for="${input.id}"]`)).not.toBeNull();
    input.value = '10';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const output = document.querySelector('output') as HTMLOutputElement;
    expect(output.textContent).toBe('6.21371');
    expect(output.closest('[aria-live="polite"]')).not.toBeNull();
    input.value = '1,5';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(document.querySelector('[role="alert"]')?.textContent).toBe(
      'Not a number: "1,5" (use a dot as the decimal separator)',
    );
    const [from, to] = Array.from(document.querySelectorAll('select')).slice(
      1,
    ) as HTMLSelectElement[];
    from.value = 'm';
    from.dispatchEvent(new Event('change', { bubbles: true }));
    to.value = 'km';
    to.dispatchEvent(new Event('change', { bubbles: true }));
    input.value = '1e3';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(output.textContent).toBe('1');
  });
});
