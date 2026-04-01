import React from 'react';
import { useDashboardSummary, useDatasets } from '../hooks/useForecast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  AlertCircle,
  Loader2,
  FileText,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { formatDate } from '../lib/utils';

export const Dashboard: React.FC = () => {
  const { data: summary, isLoading, error } = useDashboardSummary();
  const { data: datasets } = useDatasets();

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-destructive">
              <AlertCircle className="w-6 h-6" />
              <p>Error al cargar el dashboard: {error.message}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  // Datos mock para cuando no hay datos del backend
  const metrics = summary?.metrics || {
    total_forecasts: 0,
    completed_forecasts: 0,
    failed_forecasts: 0,
    total_datasets: datasets?.length || 0,
    last_forecast_date: null,
  };

  const accuracy = summary?.forecast_accuracy || {
    average_mape: 0,
    forecasts_evaluated: 0,
    accuracy_percentage: 0,
  };

  const recentForecasts = summary?.recent_forecasts || [];

  // Calcular tendencia basada en forecasts completados
  const successRate = metrics.total_forecasts > 0
    ? (metrics.completed_forecasts / metrics.total_forecasts) * 100
    : 0;

  const trend: 'upward' | 'downward' | 'stable' =
    successRate >= 80 ? 'upward' :
    successRate >= 50 ? 'stable' : 'downward';

  const trendIcon = {
    upward: TrendingUp,
    downward: TrendingDown,
    stable: Minus,
  }[trend];

  const trendColor = {
    upward: 'success',
    downward: 'destructive',
    stable: 'secondary',
  }[trend];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Resumen de actividad y métricas del sistema
          </p>
        </div>
        <Badge variant={trendColor as any} className="flex items-center gap-2">
          {React.createElement(trendIcon, { className: 'w-4 h-4' })}
          {successRate.toFixed(0)}% éxito
        </Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Forecasts
            </CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {metrics.total_forecasts}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.completed_forecasts} completados | {metrics.failed_forecasts} fallidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Datasets
            </CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {metrics.total_datasets}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Archivos CSV subidos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Precisión Promedio
            </CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {accuracy.forecasts_evaluated > 0
                ? `${(100 - accuracy.average_mape).toFixed(1)}%`
                : 'N/A'
              }
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {accuracy.forecasts_evaluated} forecasts evaluados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Último Forecast
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-foreground truncate">
              {metrics.last_forecast_date
                ? formatDate(metrics.last_forecast_date)
                : 'Sin actividad'
              }
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Fecha de última ejecución
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Forecasts */}
      <Card>
        <CardHeader>
          <CardTitle>Forecasts Recientes</CardTitle>
          <CardDescription>
            Tus últimas ejecuciones de pronóstico
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentForecasts.length > 0 ? (
            <div className="space-y-3">
              {recentForecasts.map((forecast) => (
                <div
                  key={forecast.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg bg-card"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      forecast.status === 'completed' ? 'bg-green-500' :
                      forecast.status === 'failed' ? 'bg-red-500' :
                      forecast.status === 'processing' ? 'bg-yellow-500' : 'bg-gray-500'
                    }`} />
                    <div>
                      <p className="text-sm font-medium text-foreground">{forecast.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {forecast.forecast_periods} días | {formatDate(forecast.created_at)}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      forecast.status === 'completed' ? 'success' :
                      forecast.status === 'failed' ? 'destructive' :
                      forecast.status === 'processing' ? 'warning' : 'secondary'
                    }
                  >
                    {forecast.status === 'completed' ? 'Completado' :
                     forecast.status === 'failed' ? 'Fallido' :
                     forecast.status === 'processing' ? 'Procesando' : 'Pendiente'}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No hay forecasts recientes</p>
              <p className="text-sm mt-1">Ejecuta un forecast para ver resultados</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dataset Status */}
      {datasets && datasets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Datasets Disponibles</CardTitle>
            <CardDescription>
              Archivos CSV listos para pronóstico
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {datasets.slice(0, 5).map((dataset) => (
                <div
                  key={dataset.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {dataset.is_valid ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-foreground">{dataset.filename}</p>
                      <p className="text-xs text-muted-foreground">
                        {dataset.row_count} filas | {dataset.ds_column} / {dataset.y_column}
                      </p>
                    </div>
                  </div>
                  <Badge variant={dataset.is_valid ? 'success' : 'destructive'}>
                    {dataset.is_valid ? 'Válido' : 'Inválido'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
