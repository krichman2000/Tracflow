import { describe, it, expect } from 'vitest';
import { hasPermission } from '../permissions';

describe('hasPermission', () => {
  describe('OWNER role', () => {
    it('should have all permissions', () => {
      expect(hasPermission('OWNER', 'workspace:delete')).toBe(true);
      expect(hasPermission('OWNER', 'workspace:manage_members')).toBe(true);
      expect(hasPermission('OWNER', 'project:delete')).toBe(true);
      expect(hasPermission('OWNER', 'track:delete')).toBe(true);
      expect(hasPermission('OWNER', 'file:delete')).toBe(true);
    });
  });

  describe('ADMIN role', () => {
    it('should have most permissions but not workspace:delete', () => {
      expect(hasPermission('ADMIN', 'workspace:delete')).toBe(false);
      expect(hasPermission('ADMIN', 'workspace:manage_members')).toBe(true);
      expect(hasPermission('ADMIN', 'project:delete')).toBe(true);
      expect(hasPermission('ADMIN', 'track:delete')).toBe(true);
    });
  });

  describe('CONTRIBUTOR role', () => {
    it('should have create and update permissions', () => {
      expect(hasPermission('CONTRIBUTOR', 'project:create')).toBe(true);
      expect(hasPermission('CONTRIBUTOR', 'track:create')).toBe(true);
      expect(hasPermission('CONTRIBUTOR', 'file:upload')).toBe(true);
      expect(hasPermission('CONTRIBUTOR', 'comment:create')).toBe(true);
    });

    it('should not have delete permissions', () => {
      expect(hasPermission('CONTRIBUTOR', 'project:delete')).toBe(false);
      expect(hasPermission('CONTRIBUTOR', 'track:delete')).toBe(false);
      expect(hasPermission('CONTRIBUTOR', 'file:delete')).toBe(false);
    });

    it('should not have workspace management permissions', () => {
      expect(hasPermission('CONTRIBUTOR', 'workspace:delete')).toBe(false);
      expect(hasPermission('CONTRIBUTOR', 'workspace:manage_members')).toBe(false);
    });
  });

  describe('VIEWER role', () => {
    it('should only have read permissions', () => {
      expect(hasPermission('VIEWER', 'workspace:read')).toBe(true);
      expect(hasPermission('VIEWER', 'project:read')).toBe(true);
      expect(hasPermission('VIEWER', 'track:read')).toBe(true);
      expect(hasPermission('VIEWER', 'file:download')).toBe(true);
      expect(hasPermission('VIEWER', 'comment:create')).toBe(true);
    });

    it('should not have create or update permissions', () => {
      expect(hasPermission('VIEWER', 'project:create')).toBe(false);
      expect(hasPermission('VIEWER', 'track:create')).toBe(false);
      expect(hasPermission('VIEWER', 'file:upload')).toBe(false);
      expect(hasPermission('VIEWER', 'split:update')).toBe(false);
    });
  });
});
