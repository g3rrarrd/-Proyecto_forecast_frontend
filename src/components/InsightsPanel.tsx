import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Badge } from './ui/Badge';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  AlertCircle,
  Lightbulb,
  Calendar,
  Percent,
} from 'lucide-react';
import type { ForecastResultResponse } from '../types/forecast';

interface InsightsPanelProps {
  forecast: ForecastResultResponse;
}

interface TrendInfo {
  trend: 'upward' | 'downward' | 'stable';
  growth: number;
  firstValue: number;
  lastValue: number;
}

const calculateTrend = (forecast: ForecastResultResponse): TrendInfo => {
  const predictions = forecast.predictions;

  if (!predictions || predictions.length < 2) {
    return {
      trend: 'stable',
      growth: 0,
      firstValue: 0,
      lastValue: 0,
    };
  }

  const firstValue = predictions[0].yhat;
  const lastValue = predictions[predictions.length - 1].yhat;
  const growth = firstValue !== 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0;

  let trend: 'upward' | 'downward' | 'stable' = 'stable';
  if (growth > 5) trend = 'upward';
  else if (growth < -5) trend = 'downward';

  return {
    trend,
    growth,
    firstValue,
    lastValue,
  };
};

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ forecast }) => {
  const trendInfo = calculateTrend(forecast);

  const trendIcon = {
    upward: TrendingUp,
    downward: TrendingDown,
    stable: Minus,
  }[trendInfo.trend];

  const trendColor = {
    upward: 'text-green-500 bg-green-500/10',
    downward: 'text-red-500 bg-red-500/10',
    stable: 'text-yellow-500 bg-yellow-500/10',
  }[trendInfo.trend];

  const accuracy = forecast.metrics
    ? (1 - forecast.metrics.mape / 100) * 100
    : forecast.confidence_interval * 100;

  // Calcular próximo pico (valor máximo en la predicción)
  const peakPrediction = forecast.predictions?.reduce((max, current) =>
    current.yhat > max.yhat ? current : max
  );

  return (
    <div className="space-y-4">
      {/* Trend Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${trendColor}`}>
                {React.createElement(trendIcon, { className: 'w-5 h-5' })}
              </div>
              <CardTitle className="text-base">Tendencia</CardTitle>
            </div>
            <Badge
              variant={
                trendInfo.trend === 'upward' ? 'success' :
                trendInfo.trend === 'downward' ? 'destructive' : 'warning'
              }
            >
              {trendInfo.trend === 'upward' ? 'Alcista' :
               trendInfo.trend === 'downward' ? 'Bajista' : 'Estable'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-3xl font-bold text-foreground">
              {trendInfo.growth >= 0 ? '+' : ''}{trendInfo.growth.toFixed(1)}%
            </p>
            <p className="text-sm text-muted-foreground">
              Proyección de {trendInfo.firstValue.toLocaleString('es-ES', { maximumFractionDigits: 0 })} a{' '}
              {trendInfo.lastValue.toLocaleString('es-ES', { maximumFractionDigits: 0 })}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Confidence Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Target className="w-5 h-5" />
            </div>
            <CardTitle className="text-base">Confianza del Modelo</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-3xl font-bold text-foreground">
              {accuracy.toFixed(0)}%
            </p>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${Math.min(accuracy, 100)}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {forecast.metrics?.mape && `MAPE: ${forecast.metrics.mape.toFixed(2)}%`}
              {forecast.metrics?.rmse && ` | RMSE: ${forecast.metrics.rmse.toFixed(2)}`}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Peak Card */}
      {peakPrediction && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
                <Calendar className="w-5 h-5" />
              </div>
              <CardTitle className="text-base">Próximo Pico</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-2xl font-bold text-foreground">
                {new Date(peakPrediction.ds).toLocaleDateString('es-ES', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
              <p className="text-sm text-muted-foreground">
                Valor estimado: {peakPrediction.yhat.toLocaleString('es-ES', { maximumFractionDigits: 0 })}
              </p>
              <p className="text-xs text-muted-foreground">
                Rango: {peakPrediction.yhat_lower.toLocaleString('es-ES', { maximumFractionDigits: 0 })} - {peakPrediction.yhat_upper.toLocaleString('es-ES', { maximumFractionDigits: 0 })}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendation Card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
              <Lightbulb className="w-5 h-5" />
            </div>
            <CardTitle className="text-base">Recomendación</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-foreground">
              {trendInfo.trend === 'upward'
                ? 'Se observa una tendencia alcista. Considera aumentar el stock o la capacidad de producción para aprovechar la demanda creciente.'
                : trendInfo.trend === 'downward'
                ? 'Se proyecta una tendencia bajista. Evalúa estrategias de mitigación y optimización de costos.'
                : 'La tendencia se mantiene estable. Es un buen momento para consolidar procesos y mantener la eficiencia operativa.'
              }
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Summary */}
      {forecast.metrics && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                <Percent className="w-5 h-5" />
              </div>
              <CardTitle className="text-base">Métricas del Modelo</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">
                  {forecast.metrics.mape.toFixed(1)}%
                </p>
                <p className="text-xs text-muted-foreground">MAPE</p>
              </div>
              <div className="text-center border-l border-border">
                <p className="text-2xl font-bold text-foreground">
                  {forecast.metrics.rmse.toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">RMSE</p>
              </div>
              <div className="text-center border-l border-border">
                <p className="text-2xl font-bold text-foreground">
                  {forecast.metrics.mae.toFixed(1)}
                </p>
                <p className="text-xs text-muted-foreground">MAE</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InsightsPanel;
