import { useState, useEffect, useCallback } from 'react';
import { db } from '../lib/db';
import type { Report, Indicator, Examination } from '../types';

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await db.reports.orderBy('date').reverse().toArray();
    setReports(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { reports, loading, refresh };
}

export function useIndicators(reportId?: string) {
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    if (reportId) {
      const data = await db.indicators.where('reportId').equals(reportId).toArray();
      setIndicators(data);
    } else {
      const data = await db.indicators.toArray();
      setIndicators(data);
    }
    setLoading(false);
  }, [reportId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { indicators, loading, refresh };
}

export function useAllData() {
  const [reports, setReports] = useState<Report[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const [r, i, e] = await Promise.all([
      db.reports.orderBy('date').reverse().toArray(),
      db.indicators.toArray(),
      db.examinations.toArray(),
    ]);
    setReports(r);
    setIndicators(i);
    setExaminations(e);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { reports, indicators, examinations, loading, refresh };
}
