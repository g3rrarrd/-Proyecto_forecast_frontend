import React, { useState } from 'react';
import { useRunForecast, useForecastStatus, useForecast, useDatasets } from '../hooks/useForecast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loader2, TrendingUp } from 'lucide-react';
import { ForecastChart } from '../components/charts/ForecastChart';
import { InsightsPanel } from '../components/InsightsPanel';

export const ForecastsPage: React.FC = () => {
  const [selectedDatasetId, setSelectedDatasetId] = useState<number | null>(null);
  const [forecastName, setForecastName] = useState('');
  const [periods, setPeriods] = useState(30);
  const [confidenceInterval, setConfidenceInterval] = useState(0.80);
  const [forecastId, setForecastId] = useState<number | null>(null);

  const { data: datasets, isLoading: isLoadingDatasets } = useDatasets();
  const runMutation = useRunForecast();
  const statusQuery = useForecastStatus(forecastId, !!forecastId);
  const forecastQuery = useForecast(forecastId, statusQuery.data?.status === 'SUCCESS');

  const handleRunForecast = () => {
    if (!selectedDatasetId || !forecastName) return;

    runMutation.mutate({
      dataset_id: selectedDatasetId,
      name: forecastName,
      periods,
      confidence_interval: confidenceInterval,
      use_sentiment: false,
    }, {
      onSuccess: (data) => {
        setForecastId(data.id);
      },
    });
  };

  const getStatusBadge = (status: string = 'completed') => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20 border-green-500/20">Completado</Badge>;
      case 'pending':
        return <Badge variant="outline" className="animate-pulse">Procesando</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pronósticos</h1>
          <p className="text-muted-foreground mt-1">
            Genera nuevas predicciones con el modelo Prophet
          </p>
        </div>
        {getStatusBadge()}
      </div>

      {/* Generate Form */}
      <Card>
        <CardHeader>
          <CardTitle>Generar Nuevo Pronóstico</CardTitle>
          <CardDescription>
            Configura los parámetros para la predicción
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Dataset Selection */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Dataset
              </label>
              {isLoadingDatasets ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Cargando datasets...
                </div>
              ) : (
                <select
                  value={selectedDatasetId || ''}
                  onChange={(e) => setSelectedDatasetId(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={runMutation.isPending || statusQuery.data?.status === 'STARTED'}
                >
                  <option value="" disabled>Selecciona un dataset</option>
                  {datasets?.map((dataset) => (
                    <option key={dataset.id} value={dataset.id}>
                      {dataset.filename} ({dataset.row_count} filas)
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Forecast Name */}
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Nombre del Pronóstico
              </label>
              <input
                type="text"
                value={forecastName}
                onChange={(e) => setForecastName(e.target.value)}
                placeholder="Ej: Ventas Q2 2026"
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={runMutation.isPending || statusQuery.data?.status === 'STARTED'}
              />
            </div>

            {/* Periods & Confidence */}
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Días a pronosticar
                </label>
                <select
                  value={periods}
                  onChange={(e) => setPeriods(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={runMutation.isPending || statusQuery.data?.status === 'STARTED'}
                >
                  <option value={7}>7 días</option>
                  <option value={15}>15 días</option>
                  <option value={30}>30 días</option>
                  <option value={60}>60 días</option>
                  <option value={90}>90 días</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Intervalo de Confianza
                </label>
                <select
                  value={confidenceInterval}
                  onChange={(e) => setConfidenceInterval(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  disabled={runMutation.isPending || statusQuery.data?.status === 'STARTED'}
                >
                  <option value={0.80}>80%</option>
                  <option value={0.90}>90%</option>
                  <option value={0.95}>95%</option>
                </select>
              </div>
            </div>

            <Button
              onClick={handleRunForecast}
              disabled={
                !selectedDatasetId ||
                !forecastName ||
                runMutation.isPending ||
                statusQuery.data?.status === 'STARTED'
              }
              className="w-full"
            >
              {runMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Iniciando...
                </>
              ) : (
                <>
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Generar Pronóstico
                </>
              )}
            </Button>
          </div>

          {/* Progress Indicator */}
          {(statusQuery.data?.status === 'STARTED' || statusQuery.data?.status === 'PENDING') && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    El modelo está procesando los datos...
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Esto puede tomar unos segundos
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {forecastQuery.data && forecastQuery.data.status === 'completed' && forecastQuery.data.predictions && (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Chart Section */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{forecastQuery.data.name}</CardTitle>
                    {forecastQuery.data.description && (
                      <CardDescription>{forecastQuery.data.description}</CardDescription>
                    )}
                  </div>
                  <Badge variant="success">Completado</Badge>
                </div>
                <div className="flex flex-wrap gap-4 mt-2 text-sm text-muted-foreground">
                  <span>Períodos: {forecastQuery.data.forecast_periods}</span>
                  <span>Confianza: {(forecastQuery.data.confidence_interval * 100).toFixed(0)}%</span>
                  {forecastQuery.data.metrics && (
                    <>
                      <span>MAPE: {forecastQuery.data.metrics.mape.toFixed(2)}%</span>
                      <span>RMSE: {forecastQuery.data.metrics.rmse.toFixed(2)}</span>
                    </>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <ForecastChart
                  data={forecastQuery.data.predictions}
                  title="Proyección de la Serie Temporal"
                  height={350}
                />
              </CardContent>
            </Card>
          </div>

          {/* Insights Panel */}
          <div className="lg:col-span-1">
            <InsightsPanel forecast={forecastQuery.data} />
          </div>
        </div>
      )}
    </div>
  );
};

export default ForecastsPage;
