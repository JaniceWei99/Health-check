import Dexie, { type Table } from 'dexie';
import type { Report, Indicator, Examination } from '../types';

class HealthLensDB extends Dexie {
  reports!: Table<Report, string>;
  indicators!: Table<Indicator, string>;
  examinations!: Table<Examination, string>;

  constructor() {
    super('healthlens-lite');
    this.version(1).stores({
      reports: 'id, date, createdAt',
      indicators: 'id, reportId, name, category',
    });
    this.version(2).stores({
      reports: 'id, date, createdAt',
      indicators: 'id, reportId, name, category',
      examinations: 'id, reportId, category, status',
    });
  }
}

export const db = new HealthLensDB();

export async function addReport(report: Report, indicators: Indicator[], examinations: Examination[] = []) {
  await db.transaction('rw', db.reports, db.indicators, db.examinations, async () => {
    await db.reports.add(report);
    await db.indicators.bulkAdd(indicators);
    if (examinations.length > 0) {
      await db.examinations.bulkAdd(examinations);
    }
  });
}

export async function deleteReport(reportId: string) {
  await db.transaction('rw', db.reports, db.indicators, db.examinations, async () => {
    await db.indicators.where('reportId').equals(reportId).delete();
    await db.examinations.where('reportId').equals(reportId).delete();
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

export async function getReportExaminations(reportId: string): Promise<Examination[]> {
  return db.examinations.where('reportId').equals(reportId).toArray();
}

export async function getAllExaminations(): Promise<Examination[]> {
  return db.examinations.toArray();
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
  const examinations = await db.examinations.toArray();
  return { reports, indicators, examinations, exportedAt: new Date().toISOString() };
}

export async function importData(data: { reports: Report[]; indicators: Indicator[]; examinations?: Examination[] }) {
  await db.transaction('rw', db.reports, db.indicators, db.examinations, async () => {
    await db.reports.clear();
    await db.indicators.clear();
    await db.examinations.clear();
    await db.reports.bulkAdd(data.reports);
    await db.indicators.bulkAdd(data.indicators);
    if (data.examinations && data.examinations.length > 0) {
      await db.examinations.bulkAdd(data.examinations);
    }
  });
}

export async function clearAllData() {
  await db.transaction('rw', db.reports, db.indicators, db.examinations, async () => {
    await db.reports.clear();
    await db.indicators.clear();
    await db.examinations.clear();
  });
}
