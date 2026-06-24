import Dexie, { type Table } from 'dexie';
import type { Report, Indicator } from '../types';

class HealthLensDB extends Dexie {
  reports!: Table<Report, string>;
  indicators!: Table<Indicator, string>;

  constructor() {
    super('healthlens-lite');
    this.version(1).stores({
      reports: 'id, date, createdAt',
      indicators: 'id, reportId, name, category',
    });
  }
}

export const db = new HealthLensDB();

export async function addReport(report: Report, indicators: Indicator[]) {
  await db.transaction('rw', db.reports, db.indicators, async () => {
    await db.reports.add(report);
    await db.indicators.bulkAdd(indicators);
  });
}

export async function deleteReport(reportId: string) {
  await db.transaction('rw', db.reports, db.indicators, async () => {
    await db.indicators.where('reportId').equals(reportId).delete();
    await db.reports.delete(reportId);
  });
}

export async function getAllReports(): Promise<Report[]> {
  return db.reports.orderBy('date').reverse().toArray();
}

export async function getReportIndicators(reportId: string): Promise<Indicator[]> {
  return db.indicators.where('reportId').equals(reportId).toArray();
}

export async function getAllIndicators(): Promise<Indicator[]> {
  return db.indicators.toArray();
}

export async function getIndicatorsByName(name: string): Promise<Indicator[]> {
  const indicators = await db.indicators.where('name').equals(name).toArray();
  const reports = await db.reports.toArray();
  const reportMap = new Map(reports.map(r => [r.id, r]));
  return indicators.sort((a, b) => {
    const dateA = reportMap.get(a.reportId)?.date || '';
    const dateB = reportMap.get(b.reportId)?.date || '';
    return dateA.localeCompare(dateB);
  });
}

export async function exportAllData() {
  const reports = await db.reports.toArray();
  const indicators = await db.indicators.toArray();
  return { reports, indicators, exportedAt: new Date().toISOString() };
}

export async function importData(data: { reports: Report[]; indicators: Indicator[] }) {
  await db.transaction('rw', db.reports, db.indicators, async () => {
    await db.reports.clear();
    await db.indicators.clear();
    await db.reports.bulkAdd(data.reports);
    await db.indicators.bulkAdd(data.indicators);
  });
}

export async function clearAllData() {
  await db.transaction('rw', db.reports, db.indicators, async () => {
    await db.reports.clear();
    await db.indicators.clear();
  });
}
