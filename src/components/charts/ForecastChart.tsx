import React from 'react';
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ForecastPrediction } from '../../types/forecast';

interface ForecastChartProps {
  data: ForecastPrediction[];
  historicalData?: ForecastPrediction[];
  title?: string;
  height?: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border p-3 rounded-lg shadow-lg">
        <p className="text-sm font-medium text-foreground mb-2">{label}</p>
        {data.yhat !== null && data.yhat !== undefined && (
          <>
            <p className="text-sm text-purple-400">
              Predicción: {typeof data.yhat === 'number' ? data.yhat.toLocaleString('es-ES', { maximumFractionDigits: 2 }) : data.yhat}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Rango: {typeof data.yhat_lower === 'number' ? data.yhat_lower.toLocaleString('es-ES', { maximumFractionDigits: 2 }) : data.yhat_lower} - {typeof data.yhat_upper === 'number' ? data.yhat_upper.toLocaleString('es-ES', { maximumFractionDigits: 2 }) : data.yhat_upper}
            </p>
          </>
        )}
        {data.actual !== null && data.actual !== undefined && data.actual !== undefined && (
          <p className="text-sm text-blue-400">
            Real: {typeof data.actual === 'number' ? data.actual.toLocaleString('es-ES', { maximumFractionDigits: 2 }) : data.actual}
          </p>
        )}
      </div>
    );
  }
  return null;
};

export const ForecastChart: React.FC<ForecastChartProps> = ({
  data,
  historicalData,
  title,
  height = 400,
}) => {
  // Combinar datos históricos y de predicción
  const chartData = React.useMemo(() => {
    const map = new Map<string, any>();

    // Agregar datos históricos
    if (historicalData && historicalData.length > 0) {
      historicalData.forEach((d) => {
        map.set(d.ds, {
          date: d.ds,
          actual: d.yhat,
          forecast: null,
          lower_bound: null,
          upper_bound: null,
        });
      });
    }

    // Agregar datos de predicción
    if (data && data.length > 0) {
      data.forEach((d) => {
        const existing = map.get(d.ds);
        map.set(d.ds, {
          date: d.ds,
          actual: existing?.actual || null,
          forecast: d.yhat,
          lower_bound: d.yhat_lower,
          upper_bound: d.yhat_upper,
        });
      });
    }

    return Array.from(map.values()).sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }, [data, historicalData]);

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-muted rounded-lg">
        <p className="text-muted-foreground">No hay datos para mostrar</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-lg font-semibold mb-4 text-foreground">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={chartData}>
          <defs>
            <linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8884d8" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="date"
            stroke="#9CA3AF"
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => {
              const date = new Date(value);
              return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
            }}
          />
          <YAxis
            stroke="#9CA3AF"
            tick={{ fontSize: 12 }}
            tickFormatter={(value) => value.toLocaleString('es-ES')}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />

          {/* Área de confianza (margen de incertidumbre) */}
          <Area
            type="monotone"
            dataKey="upper_bound"
            stroke="none"
            fill="url(#confidenceGradient)"
            name="Margen de Confianza"
          />
          <Area
            type="monotone"
            dataKey="lower_bound"
            stroke="none"
            fill="transparent"
            name=""
          />

          {/* Datos históricos - línea sólida azul */}
          <Line
            type="monotone"
            dataKey="actual"
            stroke="#3B82F6"
            strokeWidth={2}
            dot={false}
            name="Datos Históricos"
            connectNulls={false}
            strokeDasharray="0"
          />

          {/* Predicción - línea punteada morada */}
          <Line
            type="monotone"
            dataKey="forecast"
            stroke="#A855F7"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            name="Predicción"
            connectNulls={false}
          />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Leyenda explicativa */}
      <div className="flex items-center justify-center gap-6 mt-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-blue-500" />
          <span>Histórico</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 border-t-2 border-dashed border-purple-500" />
          <span>Predicción</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-purple-500/10 border border-purple-500/30" />
          <span>Intervalo de confianza</span>
        </div>
      </div>
    </div>
  );
};

export default ForecastChart;
