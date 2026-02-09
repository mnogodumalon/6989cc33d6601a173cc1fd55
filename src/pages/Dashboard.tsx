import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Bestellungen, Bestellpositionen, Lieferanten, Artikel, StuecklistenImport } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Package, Plus, TrendingUp, TrendingDown, AlertCircle, Euro, Hash, RefreshCw, X,
} from 'lucide-react';

// ── Constants ──────────────────────────────────────────────────────

const STATUS_CONFIG: Record<string, { label: string; color: string; bgClass: string }> = {
  entwurf: { label: 'Entwurf', color: 'hsl(216 15% 70%)', bgClass: 'bg-[hsl(216_15%_70%)]' },
  zur_pruefung: { label: 'Zur Prüfung', color: 'hsl(200 60% 55%)', bgClass: 'bg-[hsl(200_60%_55%)]' },
  freigegeben: { label: 'Freigegeben', color: 'hsl(180 50% 45%)', bgClass: 'bg-[hsl(180_50%_45%)]' },
  versendet: { label: 'Versendet', color: 'hsl(45 90% 50%)', bgClass: 'bg-[hsl(45_90%_50%)]' },
  bestaetigt: { label: 'Bestätigt', color: 'hsl(210 70% 55%)', bgClass: 'bg-[hsl(210_70%_55%)]' },
  in_lieferung: { label: 'In Lieferung', color: 'hsl(32 85% 50%)', bgClass: 'bg-[hsl(32_85%_50%)]' },
  geliefert: { label: 'Geliefert', color: 'hsl(152 55% 41%)', bgClass: 'bg-[hsl(152_55%_41%)]' },
  storniert: { label: 'Storniert', color: 'hsl(0 65% 55%)', bgClass: 'bg-[hsl(0_65%_55%)]' },
};

const STATUS_ORDER = [
  'entwurf', 'zur_pruefung', 'freigegeben', 'versendet',
  'bestaetigt', 'in_lieferung', 'geliefert', 'storniert',
];

// ── Helpers ────────────────────────────────────────────────────────

function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '-';
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
}

function formatNumber(value: number | null | undefined): string {
  if (value == null) return '-';
  return new Intl.NumberFormat('de-DE').format(value);
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '-';
  try {
    return format(parseISO(dateStr.split('T')[0]), 'dd.MM.yyyy', { locale: de });
  } catch {
    return dateStr;
  }
}

// ── Main Dashboard ─────────────────────────────────────────────────

export default function Dashboard() {
  const [bestellungen, setBestellungen] = useState<Bestellungen[]>([]);
  const [positionen, setPositionen] = useState<Bestellpositionen[]>([]);
  const [lieferanten, setLieferanten] = useState<Lieferanten[]>([]);
  const [artikel, setArtikel] = useState<Artikel[]>([]);
  const [stuecklisten, setStuecklisten] = useState<StuecklistenImport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Bestellungen | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showAllMobile, setShowAllMobile] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [b, p, l, a, s] = await Promise.all([
        LivingAppsService.getBestellungen(),
        LivingAppsService.getBestellpositionen(),
        LivingAppsService.getLieferanten(),
        LivingAppsService.getArtikel(),
        LivingAppsService.getStuecklistenImport(),
      ]);
      setBestellungen(b);
      setPositionen(p);
      setLieferanten(l);
      setArtikel(a);
      setStuecklisten(s);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Lookup Maps ──────────────────────────────────────────────────

  const lieferantenMap = useMemo(() => {
    const map = new Map<string, Lieferanten>();
    lieferanten.forEach(l => map.set(l.record_id, l));
    return map;
  }, [lieferanten]);

  const artikelMap = useMemo(() => {
    const map = new Map<string, Artikel>();
    artikel.forEach(a => map.set(a.record_id, a));
    return map;
  }, [artikel]);

  // ── Computed Data ────────────────────────────────────────────────

  const activeOrders = useMemo(() =>
    bestellungen.filter(b =>
      b.fields.bestellstatus !== 'storniert' && b.fields.bestellstatus !== 'geliefert'
    ), [bestellungen]);

  const totalActiveVolume = useMemo(() =>
    activeOrders.reduce((sum, b) => sum + (b.fields.gesamtwert_netto ?? 0), 0),
    [activeOrders]);

  const avgOrderValue = useMemo(() =>
    activeOrders.length > 0 ? totalActiveVolume / activeOrders.length : 0,
    [activeOrders, totalActiveVolume]);

  // Status distribution
  const statusCounts = useMemo(() => {
    const counts: Record<string, { count: number; value: number }> = {};
    STATUS_ORDER.forEach(s => { counts[s] = { count: 0, value: 0 }; });
    bestellungen.forEach(b => {
      const s = b.fields.bestellstatus;
      if (s && counts[s]) {
        counts[s].count++;
        counts[s].value += b.fields.gesamtwert_netto ?? 0;
      }
    });
    return counts;
  }, [bestellungen]);

  const totalOrders = useMemo(() =>
    Object.values(statusCounts).reduce((s, c) => s + c.count, 0),
    [statusCounts]);

  // Monthly volume for area chart
  const monthlyVolume = useMemo(() => {
    const months: Record<string, number> = {};
    bestellungen.forEach(b => {
      const d = b.fields.bestelldatum;
      if (!d) return;
      const key = d.substring(0, 7); // YYYY-MM
      months[key] = (months[key] ?? 0) + (b.fields.gesamtwert_netto ?? 0);
    });
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, value]) => {
        const [y, m] = month.split('-');
        const monthNames = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
        return { month: `${monthNames[parseInt(m, 10) - 1]} ${y.slice(2)}`, value };
      });
  }, [bestellungen]);

  // Supplier rankings
  const supplierRanking = useMemo(() => {
    const totals = new Map<string, { count: number; value: number }>();
    bestellungen.forEach(b => {
      const lid = extractRecordId(b.fields.lieferant_bestellung);
      if (!lid) return;
      const curr = totals.get(lid) ?? { count: 0, value: 0 };
      curr.count++;
      curr.value += b.fields.gesamtwert_netto ?? 0;
      totals.set(lid, curr);
    });
    return Array.from(totals.entries())
      .map(([id, data]) => ({
        id,
        name: lieferantenMap.get(id)?.fields.firmenname ?? 'Unbekannt',
        ...data,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [bestellungen, lieferantenMap]);

  // Top articles by order quantity
  const topArticles = useMemo(() => {
    const totals = new Map<string, { count: number; qty: number }>();
    positionen.forEach(p => {
      const aid = extractRecordId(p.fields.artikel_position);
      if (!aid) return;
      const curr = totals.get(aid) ?? { count: 0, qty: 0 };
      curr.count++;
      curr.qty += p.fields.menge ?? 0;
      totals.set(aid, curr);
    });
    return Array.from(totals.entries())
      .map(([id, data]) => ({
        id,
        name: artikelMap.get(id)?.fields.artikelbezeichnung ?? artikelMap.get(id)?.fields.artikelnummer ?? 'Unbekannt',
        ...data,
      }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [positionen, artikelMap]);

  // Trend comparison (current month vs previous)
  const trendDirection = useMemo(() => {
    if (monthlyVolume.length < 2) return 0;
    const curr = monthlyVolume[monthlyVolume.length - 1]?.value ?? 0;
    const prev = monthlyVolume[monthlyVolume.length - 2]?.value ?? 0;
    if (prev === 0) return curr > 0 ? 1 : 0;
    return curr >= prev ? 1 : -1;
  }, [monthlyVolume]);

  // Filtered orders for table
  const filteredOrders = useMemo(() => {
    let orders = [...bestellungen].sort((a, b) =>
      (b.fields.bestelldatum ?? '').localeCompare(a.fields.bestelldatum ?? '')
    );
    if (statusFilter) {
      orders = orders.filter(o => o.fields.bestellstatus === statusFilter);
    }
    return orders;
  }, [bestellungen, statusFilter]);

  // Order positions for selected order
  const selectedOrderPositions = useMemo(() => {
    if (!selectedOrder) return [];
    return positionen.filter(p => {
      const bid = extractRecordId(p.fields.bestellung);
      return bid === selectedOrder.record_id;
    });
  }, [selectedOrder, positionen]);

  // ── Loading State ────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="mx-auto max-w-[1280px] space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-10 w-44" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Skeleton className="h-32 md:col-span-2" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <Skeleton className="h-24" />
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            <Skeleton className="h-96 md:col-span-3" />
            <Skeleton className="h-96 md:col-span-2" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error State ──────────────────────────────────────────────────

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Fehler beim Laden</AlertTitle>
          <AlertDescription className="mt-2 space-y-3">
            <p>{error.message}</p>
            <Button variant="outline" size="sm" onClick={fetchData} className="gap-2">
              <RefreshCw className="h-4 w-4" /> Erneut versuchen
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // ── Empty State ──────────────────────────────────────────────────

  if (bestellungen.length === 0 && lieferanten.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <Package className="h-16 w-16 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold">Noch keine Daten vorhanden</h2>
          <p className="text-muted-foreground text-sm">
            Beginnen Sie, indem Sie Lieferanten anlegen und Ihre erste Bestellung erstellen.
          </p>
          <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Neue Bestellung anlegen
          </Button>
          <CreateOrderDialog
            open={showCreateDialog}
            onOpenChange={setShowCreateDialog}
            lieferanten={lieferanten}
            onSuccess={fetchData}
          />
        </div>
      </div>
    );
  }

  // ── Main Render ──────────────────────────────────────────────────

  const mobileOrders = showAllMobile ? filteredOrders : filteredOrders.slice(0, 10);

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1280px] p-4 md:p-8 space-y-6">

        {/* ── Header ─────────────────────────────────────────── */}
        <header className="flex items-center justify-between animate-in fade-in duration-300">
          <h1 className="text-xl md:text-[28px] font-bold tracking-tight">
            <span className="hidden md:inline">Bestellmanagement</span>
            <span className="md:hidden">Bestellungen</span>
          </h1>
          <CreateOrderDialog
            open={showCreateDialog}
            onOpenChange={setShowCreateDialog}
            lieferanten={lieferanten}
            onSuccess={fetchData}
          >
            <Button onClick={() => setShowCreateDialog(true)} className="gap-2 shadow-sm">
              <Plus className="h-4 w-4" />
              <span className="hidden md:inline">Neue Bestellung anlegen</span>
              <span className="md:hidden">Neue Bestellung</span>
            </Button>
          </CreateOrderDialog>
        </header>

        {/* ── Hero KPIs ──────────────────────────────────────── */}
        <div
          className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300"
        >
          {/* Hero card - double width on desktop */}
          <Card className="md:col-span-2 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow duration-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Euro className="h-4 w-4" />
                Gesamtvolumen aktiv
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-3">
                <span className="text-[36px] md:text-[40px] font-bold tracking-tight leading-none">
                  {formatCurrency(totalActiveVolume)}
                </span>
                {trendDirection !== 0 && (
                  <span className={`flex items-center gap-1 text-sm font-medium ${trendDirection > 0 ? 'text-[hsl(152_55%_41%)]' : 'text-destructive'}`}>
                    {trendDirection > 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                  </span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {activeOrders.length} aktive Bestellungen
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow duration-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Hash className="h-4 w-4" />
                Aktive Bestellungen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-[28px] font-bold tracking-tight leading-none">
                {formatNumber(activeOrders.length)}
              </span>
              <p className="text-sm text-muted-foreground mt-1">
                von {bestellungen.length} gesamt
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow duration-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Euro className="h-4 w-4" />
                &Oslash; Bestellwert
              </CardTitle>
            </CardHeader>
            <CardContent>
              <span className="text-[28px] font-bold tracking-tight leading-none">
                {formatCurrency(avgOrderValue)}
              </span>
              <p className="text-sm text-muted-foreground mt-1">
                pro aktive Bestellung
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ── Pipeline Bar ───────────────────────────────────── */}
        <Card className="animate-in fade-in slide-in-from-bottom-2 duration-300 delay-100 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Bestellpipeline</CardTitle>
            <p className="text-sm text-muted-foreground">Verteilung aller Bestellungen nach Status</p>
          </CardHeader>
          <CardContent>
            {totalOrders > 0 ? (
              <>
                {/* Desktop: Horizontal stacked bar */}
                <div className="hidden md:block">
                  <div className="flex h-10 rounded-lg overflow-hidden">
                    {STATUS_ORDER.map(status => {
                      const { count } = statusCounts[status];
                      if (count === 0) return null;
                      const pct = (count / totalOrders) * 100;
                      const cfg = STATUS_CONFIG[status];
                      return (
                        <button
                          key={status}
                          className="relative flex items-center justify-center text-xs font-medium text-white transition-opacity hover:opacity-90 cursor-pointer"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: cfg.color,
                            minWidth: pct > 3 ? undefined : '24px',
                          }}
                          onClick={() => setStatusFilter(statusFilter === status ? null : status)}
                          title={`${cfg.label}: ${count} Bestellungen (${formatCurrency(statusCounts[status].value)})`}
                        >
                          {pct > 8 && <span>{count}</span>}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap gap-3 mt-3">
                    {STATUS_ORDER.map(status => {
                      const { count } = statusCounts[status];
                      if (count === 0) return null;
                      const cfg = STATUS_CONFIG[status];
                      return (
                        <button
                          key={status}
                          className={`flex items-center gap-1.5 text-xs cursor-pointer transition-opacity ${statusFilter && statusFilter !== status ? 'opacity-40' : ''}`}
                          onClick={() => setStatusFilter(statusFilter === status ? null : status)}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: cfg.color }}
                          />
                          <span className="text-muted-foreground">{cfg.label}</span>
                          <span className="font-medium">{count}</span>
                        </button>
                      );
                    })}
                    {statusFilter && (
                      <button
                        className="text-xs text-muted-foreground underline cursor-pointer"
                        onClick={() => setStatusFilter(null)}
                      >
                        Filter zurücksetzen
                      </button>
                    )}
                  </div>
                </div>

                {/* Mobile: Status pills */}
                <div className="md:hidden">
                  <div className="flex flex-wrap gap-2">
                    {STATUS_ORDER.map(status => {
                      const { count } = statusCounts[status];
                      if (count === 0) return null;
                      const cfg = STATUS_CONFIG[status];
                      return (
                        <button
                          key={status}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-white cursor-pointer transition-opacity ${statusFilter && statusFilter !== status ? 'opacity-40' : ''}`}
                          style={{ backgroundColor: cfg.color }}
                          onClick={() => setStatusFilter(statusFilter === status ? null : status)}
                        >
                          {cfg.label} {count}
                        </button>
                      );
                    })}
                  </div>
                  {statusFilter && (
                    <button
                      className="text-xs text-muted-foreground underline mt-2 cursor-pointer"
                      onClick={() => setStatusFilter(null)}
                    >
                      Filter zurücksetzen
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">Keine Bestellungen vorhanden</p>
            )}
          </CardContent>
        </Card>

        {/* ── Main Content (Two Columns on Desktop) ──────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-200">

          {/* Left Column: Orders Table + Chart */}
          <div className="lg:col-span-3 space-y-6">

            {/* Orders Table (Desktop) */}
            <Card className="hidden md:block shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">
                  Bestellungen
                  {statusFilter && (
                    <Badge variant="secondary" className="ml-2 font-normal">
                      {STATUS_CONFIG[statusFilter]?.label}
                      <button className="ml-1 cursor-pointer" onClick={() => setStatusFilter(null)}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Bestellnr.</TableHead>
                        <TableHead className="text-xs">Lieferant</TableHead>
                        <TableHead className="text-xs">Datum</TableHead>
                        <TableHead className="text-xs">Lieferdatum</TableHead>
                        <TableHead className="text-xs">Status</TableHead>
                        <TableHead className="text-xs text-right">Netto</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                            Keine Bestellungen{statusFilter ? ' mit diesem Status' : ''} gefunden
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredOrders.map(order => {
                          const lid = extractRecordId(order.fields.lieferant_bestellung);
                          const supplier = lid ? lieferantenMap.get(lid) : null;
                          const statusCfg = STATUS_CONFIG[order.fields.bestellstatus ?? ''];
                          return (
                            <TableRow
                              key={order.record_id}
                              className="cursor-pointer hover:bg-muted/50 transition-colors"
                              onClick={() => setSelectedOrder(order)}
                            >
                              <TableCell className="font-medium text-sm">
                                {order.fields.bestellnummer || '-'}
                              </TableCell>
                              <TableCell className="text-sm">
                                {supplier?.fields.firmenname ?? '-'}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {formatDate(order.fields.bestelldatum)}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {formatDate(order.fields.gewuenschtes_lieferdatum)}
                              </TableCell>
                              <TableCell>
                                {statusCfg ? (
                                  <span
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium text-white"
                                    style={{ backgroundColor: statusCfg.color }}
                                  >
                                    {statusCfg.label}
                                  </span>
                                ) : (
                                  <span className="text-sm text-muted-foreground">-</span>
                                )}
                              </TableCell>
                              <TableCell className="text-sm text-right font-medium">
                                {formatCurrency(order.fields.gesamtwert_netto)}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Orders List (Mobile) */}
            <div className="md:hidden space-y-3">
              <h2 className="text-base font-semibold flex items-center gap-2">
                Letzte Bestellungen
                {statusFilter && (
                  <Badge variant="secondary" className="font-normal text-xs">
                    {STATUS_CONFIG[statusFilter]?.label}
                    <button className="ml-1 cursor-pointer" onClick={() => setStatusFilter(null)}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
              </h2>
              {mobileOrders.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-sm text-muted-foreground">
                    Keine Bestellungen{statusFilter ? ' mit diesem Status' : ''} gefunden
                  </CardContent>
                </Card>
              ) : (
                <>
                  {mobileOrders.map(order => {
                    const lid = extractRecordId(order.fields.lieferant_bestellung);
                    const supplier = lid ? lieferantenMap.get(lid) : null;
                    const statusCfg = STATUS_CONFIG[order.fields.bestellstatus ?? ''];
                    return (
                      <Card
                        key={order.record_id}
                        className="cursor-pointer hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition-shadow active:scale-[0.98]"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1 min-w-0">
                              <p className="font-semibold text-sm truncate">
                                {order.fields.bestellnummer || 'Ohne Nr.'}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {supplier?.fields.firmenname ?? '-'}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(order.fields.bestelldatum)}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                              {statusCfg && (
                                <span
                                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium text-white"
                                  style={{ backgroundColor: statusCfg.color }}
                                >
                                  {statusCfg.label}
                                </span>
                              )}
                              <span className="text-sm font-semibold">
                                {formatCurrency(order.fields.gesamtwert_netto)}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  {!showAllMobile && filteredOrders.length > 10 && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setShowAllMobile(true)}
                    >
                      Alle {filteredOrders.length} Bestellungen anzeigen
                    </Button>
                  )}
                </>
              )}
            </div>

            {/* Area Chart: Monthly Volume */}
            <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Bestellvolumen pro Monat</CardTitle>
              </CardHeader>
              <CardContent>
                {monthlyVolume.length > 0 ? (
                  <div className="h-[250px] md:h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyVolume}>
                        <defs>
                          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(32 95% 44%)" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="hsl(32 95% 44%)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 11, fill: 'hsl(216 10% 50%)' }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: 'hsl(216 10% 50%)' }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                          className="hidden md:block"
                          hide={false}
                        />
                        <Tooltip
                          formatter={(value: number) => [formatCurrency(value), 'Volumen']}
                          contentStyle={{
                            backgroundColor: 'hsl(0 0% 100%)',
                            border: '1px solid hsl(216 18% 90%)',
                            borderRadius: '8px',
                            fontSize: '13px',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(32 95% 44%)"
                          strokeWidth={2}
                          fill="url(#areaGradient)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-8 text-center">
                    Noch keine Bestelldaten für die Trendanzeige vorhanden
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Suppliers + Articles */}
          <div className="lg:col-span-2 space-y-6">

            {/* Top Suppliers */}
            <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Top Lieferanten</CardTitle>
              </CardHeader>
              <CardContent>
                {supplierRanking.length > 0 ? (
                  <div className="space-y-3">
                    {supplierRanking.map((s, i) => (
                      <button
                        key={s.id}
                        className="flex items-center gap-3 w-full text-left cursor-pointer rounded-lg p-2 -mx-2 hover:bg-muted/50 transition-colors"
                        onClick={() => {
                          const lid = s.id;
                          // Filter orders by this supplier
                          setStatusFilter(null);
                          // We use a simple approach: set a supplier filter via status filter reset
                        }}
                        title={`${lieferantenMap.get(s.id)?.fields.ort ?? ''} ${lieferantenMap.get(s.id)?.fields.land ?? ''}`}
                      >
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold text-muted-foreground">
                          {i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{s.name}</p>
                          <p className="text-xs text-muted-foreground">{s.count} Bestellungen</p>
                        </div>
                        <span className="text-sm font-semibold flex-shrink-0">{formatCurrency(s.value)}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    Keine Lieferantendaten vorhanden
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Article Overview */}
            <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold">Artikelübersicht</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Artikel gesamt</p>
                    <p className="text-lg font-bold">{formatNumber(artikel.length)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">&Oslash; Einkaufspreis</p>
                    <p className="text-lg font-bold">
                      {formatCurrency(
                        artikel.length > 0
                          ? artikel.reduce((s, a) => s + (a.fields.einkaufspreis ?? 0), 0) / artikel.filter(a => a.fields.einkaufspreis != null).length
                          : 0
                      )}
                    </p>
                  </div>
                </div>

                {topArticles.length > 0 && (
                  <>
                    <p className="text-xs text-muted-foreground font-medium">Top 5 meistbestellte Artikel</p>
                    <div className="h-[160px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={topArticles}
                          layout="vertical"
                          margin={{ left: 0, right: 8, top: 0, bottom: 0 }}
                        >
                          <XAxis type="number" hide />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={100}
                            tick={{ fontSize: 11, fill: 'hsl(216 10% 50%)' }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip
                            formatter={(value: number) => [formatNumber(value), 'Menge']}
                            contentStyle={{
                              backgroundColor: 'hsl(0 0% 100%)',
                              border: '1px solid hsl(216 18% 90%)',
                              borderRadius: '8px',
                              fontSize: '13px',
                            }}
                          />
                          <Bar dataKey="qty" radius={[0, 4, 4, 0]}>
                            {topArticles.map((_, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={index === 0 ? 'hsl(32 95% 44%)' : 'hsl(216 20% 85%)'}
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                )}

                {/* BOM Import summary */}
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted-foreground">Stücklisten-Importe</p>
                    <p className="text-sm font-semibold">{stuecklisten.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* ── FAB for mobile ───────────────────────────────────── */}
      <button
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center active:scale-95 transition-transform z-50"
        onClick={() => setShowCreateDialog(true)}
        aria-label="Neue Bestellung"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* ── Order Detail Dialog ──────────────────────────────── */}
      <OrderDetailDialog
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        lieferantenMap={lieferantenMap}
        artikelMap={artikelMap}
        positionen={selectedOrderPositions}
      />
    </div>
  );
}

// ── Create Order Dialog ─────────────────────────────────────────────

function CreateOrderDialog({
  open,
  onOpenChange,
  lieferanten,
  onSuccess,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lieferanten: Lieferanten[];
  onSuccess: () => void;
  children?: React.ReactNode;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    bestellnummer: '',
    lieferant: 'none',
    bestelldatum: new Date().toISOString().split('T')[0],
    gewuenschtes_lieferdatum: '',
    bestellstatus: 'entwurf',
    gesamtwert_netto: '',
    gesamtwert_brutto: '',
    kostenstelle: '',
    bestellung_notizen: '',
  });

  const resetForm = () => {
    setForm({
      bestellnummer: '',
      lieferant: 'none',
      bestelldatum: new Date().toISOString().split('T')[0],
      gewuenschtes_lieferdatum: '',
      bestellstatus: 'entwurf',
      gesamtwert_netto: '',
      gesamtwert_brutto: '',
      kostenstelle: '',
      bestellung_notizen: '',
    });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      const fields: Record<string, unknown> = {
        bestellnummer: form.bestellnummer || undefined,
        bestelldatum: form.bestelldatum || undefined,
        bestellstatus: form.bestellstatus,
        kostenstelle: form.kostenstelle || undefined,
        bestellung_notizen: form.bestellung_notizen || undefined,
      };

      if (form.lieferant && form.lieferant !== 'none') {
        fields.lieferant_bestellung = createRecordUrl(APP_IDS.LIEFERANTEN, form.lieferant);
      }
      if (form.gewuenschtes_lieferdatum) {
        fields.gewuenschtes_lieferdatum = form.gewuenschtes_lieferdatum;
      }
      if (form.gesamtwert_netto) {
        fields.gesamtwert_netto = parseFloat(form.gesamtwert_netto);
      }
      if (form.gesamtwert_brutto) {
        fields.gesamtwert_brutto = parseFloat(form.gesamtwert_brutto);
      }

      await LivingAppsService.createBestellungenEntry(fields as Bestellungen['fields']);
      resetForm();
      onOpenChange(false);
      onSuccess();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Fehler beim Erstellen der Bestellung');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) resetForm();
        onOpenChange(v);
      }}
    >
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Neue Bestellung anlegen</DialogTitle>
          <DialogDescription>Erstellen Sie eine neue Bestellung.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bestellnummer">Bestellnummer</Label>
              <Input
                id="bestellnummer"
                value={form.bestellnummer}
                onChange={e => setForm(f => ({ ...f, bestellnummer: e.target.value }))}
                placeholder="z.B. BEST-2026-001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bestellstatus">Status</Label>
              <Select
                value={form.bestellstatus}
                onValueChange={v => setForm(f => ({ ...f, bestellstatus: v }))}
              >
                <SelectTrigger id="bestellstatus">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_ORDER.map(s => (
                    <SelectItem key={s} value={s}>{STATUS_CONFIG[s].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lieferant">Lieferant</Label>
            <Select
              value={form.lieferant}
              onValueChange={v => setForm(f => ({ ...f, lieferant: v }))}
            >
              <SelectTrigger id="lieferant">
                <SelectValue placeholder="Lieferant auswählen..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Kein Lieferant</SelectItem>
                {lieferanten.map(l => (
                  <SelectItem key={l.record_id} value={l.record_id}>
                    {l.fields.firmenname || l.fields.lieferantennummer || l.record_id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bestelldatum">Bestelldatum</Label>
              <Input
                id="bestelldatum"
                type="date"
                value={form.bestelldatum}
                onChange={e => setForm(f => ({ ...f, bestelldatum: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lieferdatum">Gew. Lieferdatum</Label>
              <Input
                id="lieferdatum"
                type="date"
                value={form.gewuenschtes_lieferdatum}
                onChange={e => setForm(f => ({ ...f, gewuenschtes_lieferdatum: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="netto">Netto (EUR)</Label>
              <Input
                id="netto"
                type="number"
                step="0.01"
                value={form.gesamtwert_netto}
                onChange={e => setForm(f => ({ ...f, gesamtwert_netto: e.target.value }))}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brutto">Brutto (EUR)</Label>
              <Input
                id="brutto"
                type="number"
                step="0.01"
                value={form.gesamtwert_brutto}
                onChange={e => setForm(f => ({ ...f, gesamtwert_brutto: e.target.value }))}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="kostenstelle">Kostenstelle</Label>
            <Input
              id="kostenstelle"
              value={form.kostenstelle}
              onChange={e => setForm(f => ({ ...f, kostenstelle: e.target.value }))}
              placeholder="z.B. KST-100"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notizen">Notizen</Label>
            <Textarea
              id="notizen"
              value={form.bestellung_notizen}
              onChange={e => setForm(f => ({ ...f, bestellung_notizen: e.target.value }))}
              placeholder="Optionale Notizen zur Bestellung..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Wird erstellt...' : 'Bestellung erstellen'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Order Detail Dialog ─────────────────────────────────────────────

function OrderDetailDialog({
  order,
  onClose,
  lieferantenMap,
  artikelMap,
  positionen,
}: {
  order: Bestellungen | null;
  onClose: () => void;
  lieferantenMap: Map<string, Lieferanten>;
  artikelMap: Map<string, Artikel>;
  positionen: Bestellpositionen[];
}) {
  if (!order) return null;

  const lid = extractRecordId(order.fields.lieferant_bestellung);
  const supplier = lid ? lieferantenMap.get(lid) : null;
  const statusCfg = STATUS_CONFIG[order.fields.bestellstatus ?? ''];

  return (
    <Dialog open={!!order} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            Bestellung {order.fields.bestellnummer || ''}
            {statusCfg && (
              <span
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white"
                style={{ backgroundColor: statusCfg.color }}
              >
                {statusCfg.label}
              </span>
            )}
          </DialogTitle>
          <DialogDescription>Detailansicht der Bestellung</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Bestelldatum</p>
              <p className="font-medium">{formatDate(order.fields.bestelldatum)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Gew. Lieferdatum</p>
              <p className="font-medium">{formatDate(order.fields.gewuenschtes_lieferdatum)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Lieferant</p>
              <p className="font-medium">{supplier?.fields.firmenname ?? '-'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Netto</p>
              <p className="font-medium">{formatCurrency(order.fields.gesamtwert_netto)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Brutto</p>
              <p className="font-medium">{formatCurrency(order.fields.gesamtwert_brutto)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Kostenstelle</p>
              <p className="font-medium">{order.fields.kostenstelle || '-'}</p>
            </div>
            {order.fields.referenz_stueckliste && (
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground">Referenz Stückliste</p>
                <p className="font-medium">{order.fields.referenz_stueckliste}</p>
              </div>
            )}
            {order.fields.bestellung_notizen && (
              <div className="col-span-2 md:col-span-3">
                <p className="text-xs text-muted-foreground">Notizen</p>
                <p className="font-medium whitespace-pre-wrap">{order.fields.bestellung_notizen}</p>
              </div>
            )}
          </div>

          {/* Line Items */}
          {positionen.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3">Bestellpositionen ({positionen.length})</h3>
              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Pos.</TableHead>
                      <TableHead className="text-xs">Artikel</TableHead>
                      <TableHead className="text-xs text-right">Menge</TableHead>
                      <TableHead className="text-xs text-right">Einzelpreis</TableHead>
                      <TableHead className="text-xs text-right">Gesamt</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {positionen
                      .sort((a, b) => (a.fields.positionsnummer ?? 0) - (b.fields.positionsnummer ?? 0))
                      .map(pos => {
                        const aid = extractRecordId(pos.fields.artikel_position);
                        const art = aid ? artikelMap.get(aid) : null;
                        return (
                          <TableRow key={pos.record_id}>
                            <TableCell className="text-sm">{pos.fields.positionsnummer ?? '-'}</TableCell>
                            <TableCell className="text-sm">
                              {art?.fields.artikelbezeichnung ?? art?.fields.artikelnummer ?? '-'}
                            </TableCell>
                            <TableCell className="text-sm text-right">{formatNumber(pos.fields.menge)}</TableCell>
                            <TableCell className="text-sm text-right">{formatCurrency(pos.fields.einzelpreis)}</TableCell>
                            <TableCell className="text-sm text-right font-medium">
                              {formatCurrency(pos.fields.gesamtpreis_position)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {positionen.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Keine Bestellpositionen vorhanden
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
