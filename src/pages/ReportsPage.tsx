// pages/ReportsPage.tsx
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { FileText, Download, Printer, CheckCircle, Loader2 } from 'lucide-react';
import { useExportPDF } from '../hooks/useExportPDF';

const mockReports = [
  {
    id: 1,
    title: 'Reporte Mensual - Marzo 2026',
    date: '2026-03-31',
    type: 'Mensual',
    status: 'completed',
  },
  {
    id: 2,
    title: 'Análisis Q1 2026',
    date: '2026-03-28',
    type: 'Trimestral',
    status: 'completed',
  },
  {
    id: 3,
    title: 'Proyección Anual 2026',
    date: '2026-03-15',
    type: 'Anual',
    status: 'completed',
  },
];

export const ReportsPage: React.FC = () => {
  const [exportingId, setExportingId] = useState<number | null>(null);
  const [exportedIds, setExportedIds] = useState<number[]>([]);
  const { exportToPDF } = useExportPDF();

  const handleExportPDF = async (reportId: number, title: string) => {
    setExportingId(reportId);
    const success = await exportToPDF('report-content', `${title.replace(/\s+/g, '_')}.pdf`);
    setExportingId(null);
    if (success) {
      setExportedIds((prev) => [...prev, reportId]);
      setTimeout(() => {
        setExportedIds((prev) => prev.filter((id) => id !== reportId));
      }, 3000);
    }
  };

  const handlePrint = (_reportId: number) => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reportes</h1>
        <p className="text-muted-foreground mt-1">
          Exporta y comparte tus análisis predictivos
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reportes Generados</CardTitle>
          <CardDescription>
            Historial de reportes exportados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockReports.map((report) => (
              <div
                key={report.id}
                className="flex items-center justify-between p-4 bg-muted rounded-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{report.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {report.type} | {new Date(report.date).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handlePrint(report.id)}
                    title="Imprimir"
                  >
                    <Printer className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={exportedIds.includes(report.id) ? 'outline' : 'default'}
                    size="icon"
                    onClick={() => handleExportPDF(report.id, report.title)}
                    disabled={exportingId === report.id}
                    title="Exportar PDF"
                  >
                    {exportingId === report.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : exportedIds.includes(report.id) ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Generar Nuevo Reporte</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <select className="h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm flex-1">
                <option>Últimos 7 días</option>
                <option>Últimos 30 días</option>
                <option>Este mes</option>
                <option>Este trimestre</option>
                <option>Este año</option>
              </select>
              <Button>
                <Download className="w-4 h-4 mr-2" />
                Generar Reporte
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Los reportes se generan en formato PDF e incluyen: gráficas de pronóstico,
              métricas del modelo (MAPE, RMSE, MAE), y recomendaciones basadas en IA.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Hidden content for PDF export */}
      <div id="report-content" className="hidden">
        <div className="p-8 bg-[#0B1120] text-white">
          <h1 className="text-2xl font-bold mb-4">Predictor-X Report</h1>
          <p className="text-gray-400 mb-6">
            {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <div className="grid gap-4">
            <div className="p-4 bg-[#1E293B] rounded-lg">
              <h3 className="font-semibold mb-2">Resumen Ejecutivo</h3>
              <p className="text-sm text-gray-400">
                Este reporte contiene los análisis predictivos generados por el modelo Prophet,
                incluyendo tendencias, intervalos de confianza y recomendaciones estratégicas.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
