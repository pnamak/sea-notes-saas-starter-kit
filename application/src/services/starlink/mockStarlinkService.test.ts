import { MockStarlinkService } from './mockStarlinkService';

describe('MockStarlinkService', () => {
  it('lists demo terminals for the Pacific Networks reseller inventory', async () => {
    const service = new MockStarlinkService();
    const terminals = await service.listUserTerminals();
    expect(terminals.length).toBeGreaterThan(0);
    expect(terminals[0].accountNumber).toBe('ACC-PACIFIC-NETWORKS');
  });

  it('supports reboot, stow, and unstow control actions', async () => {
    const service = new MockStarlinkService();
    const terminals = await service.listUserTerminals();
    const deviceId = terminals[0].deviceId;

    const reboot = await service.controlTerminal(deviceId, 'reboot');
    expect(reboot.success).toBe(true);

    const stow = await service.controlTerminal(deviceId, 'stow');
    expect(stow.success).toBe(true);
    expect((await service.getUserTerminal(deviceId))?.status).toBe('STOWED');

    const unstow = await service.controlTerminal(deviceId, 'unstow');
    expect(unstow.success).toBe(true);
    expect((await service.getUserTerminal(deviceId))?.status).toBe('ONLINE');
  });
});
