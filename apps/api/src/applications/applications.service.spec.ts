import { NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../prisma/prisma.service';
import { ApplicationsService } from './applications.service';
import { toData } from './mappers';

const service = (db: object) => new ApplicationsService(db as unknown as PrismaService);

describe('ApplicationsService', () => {
  it("will not change another account's application", async () => {
    const update = jest.fn();
    const count = jest.fn().mockResolvedValue(0);
    await expect(
      service({ application: { count, update } }).update('me', 'theirs', { stage: 'OFFER' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(count).toHaveBeenCalledWith({ where: { id: 'theirs', userId: 'me' } });
    expect(update).not.toHaveBeenCalled();
  });

  it('scopes deletes to the owner', async () => {
    const deleteMany = jest.fn().mockResolvedValue({ count: 0 });
    await expect(service({ application: { deleteMany } }).remove('me', 'x')).rejects.toThrow();
    expect(deleteMany).toHaveBeenCalledWith({ where: { id: 'x', userId: 'me' } });
  });

  it('leaves absent fields alone and clears empty ones', () => {
    const data = toData({ location: '', followUpAt: null });
    expect(data.location).toBeNull();
    expect(data.followUpAt).toBeNull();
    expect(data.salary).toBeUndefined();
    expect(toData({ appliedAt: '2026-12-05' }).appliedAt?.toISOString()).toContain('2026-12-05');
  });
});
