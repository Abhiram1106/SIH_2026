import Dexie from 'dexie';

export const db = new Dexie('NERAccessibilityOfflineDB');

db.version(1).stores({
  offlineReports: '++id, category, severity, submitted_at, synced',
  cachedMapSegments: 'osm_way_id, district, current_risk_score, is_flagged'
});

export const offlineReportStore = {
  async saveReportOffline(reportData) {
    return await db.offlineReports.add({
      ...reportData,
      synced: false,
      submitted_at: new Date().toISOString()
    });
  },

  async getPendingReports() {
    return await db.offlineReports.where('synced').equals(0).or('synced').equals(false).toArray();
  },

  async markAsSynced(id) {
    return await db.offlineReports.update(id, { synced: true });
  },

  async clearSynced() {
    return await db.offlineReports.where('synced').equals(true).delete();
  },

  async countPending() {
    return await db.offlineReports.where('synced').equals(false).or('synced').equals(0).count();
  }
};

