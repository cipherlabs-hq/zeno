import { describe, expect, it, vi } from 'vitest';
import { mount } from './helpers.js';

describe('zeno-toast', () => {
  it('warns once that it is deprecated', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount('<zeno-toast></zeno-toast><zeno-toast></zeno-toast>');
    const calls = warn.mock.calls.filter(([message]) =>
      String(message).includes('zeno-toast is deprecated')
    );
    expect(calls).toHaveLength(1);
    expect(String(calls[0][0])).toContain('zeno-toaster');
    warn.mockRestore();
  });
});
