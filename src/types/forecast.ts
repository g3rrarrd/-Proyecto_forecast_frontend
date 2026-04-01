// Tipos para Forecast - Alineados con los schemas de Pydantic del backend

export type ForecastStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface ForecastPrediction {
  ds: string; // fecha ISO
  yhat: number;
  yhat_lower: number;
  yhat_upper: number;
}

export interface ForecastComponents {
  trend: ForecastPrediction[];
  weekly?: ForecastPrediction[];
  yearly?: ForecastPrediction[];
}

export interface ForecastMetrics {
  mape: number; // Mean Absolute Percentage Error
  rmse: number; // Root Mean Squared Error
  mae: number;  // Mean Absolute Error
}

export interface ForecastResult {
  id: number;
  name: string;
  description?: string | null;
  status: ForecastStatus;
  forecast_periods: number;
  confidence_interval: number;
  has_sentiment_regressor: boolean;
  predictions: ForecastPrediction[] | null;
  components: ForecastComponents | null;
  metrics: ForecastMetrics | null;
  error_message?: string | null;
  created_at: string; // ISO datetime
  completed_at?: string | null; // ISO datetime
}

// Response del endpoint GET /forecast/{id}
export type ForecastResultResponse = ForecastResult;

// Request del endpoint POST /forecast/run
export interface ForecastRunRequest {
  dataset_id: number;
  name: string; // 1-100 caracteres
  description?: string;
  periods?: number; // 1-365, default: 30
  confidence_interval?: number; // 0.5-0.99, default: 0.80
  use_sentiment?: boolean; // default: false
}

// Response del endpoint GET /forecast/{id}/status
export interface TaskStatusResponse {
  task_id: string;
  status: 'PENDING' | 'STARTED' | 'SUCCESS' | 'FAILURE';
  result?: any;
}

// Tipos para Dataset
export interface Dataset {
  id: number;
  filename: string;
  file_size?: number | null;
  ds_column?: string | null; // columna fecha detectada
  y_column?: string | null; // columna valores detectada
  sentiment_column?: string | null;
  is_valid: boolean;
  validation_errors?: string[] | null;
  row_count?: number | null;
  created_at: string; // ISO datetime
}

export interface DatasetUploadResponse extends Dataset {}

// Tipos para Auth
export interface UserRegister {
  email: string;
  username: string;
  password: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserResponse {
  id: number;
  email: string;
  username: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: UserResponse;
}

// Tipos para Dashboard
export interface DashboardMetrics {
  total_forecasts: number;
  completed_forecasts: number;
  failed_forecasts: number;
  total_datasets: number;
  last_forecast_date?: string | null;
}

export interface RecentForecast {
  id: number;
  name: string;
  status: ForecastStatus;
  created_at: string;
  forecast_periods: number;
}

export interface ForecastAccuracy {
  average_mape: number;
  forecasts_evaluated: number;
  accuracy_percentage: number;
}

export interface DashboardSummaryResponse {
  metrics: DashboardMetrics;
  recent_forecasts: RecentForecast[];
  forecast_accuracy: ForecastAccuracy;
}

// Tipos para NLP
export interface NLPAnalyzeRequest {
  texts: string[]; // mínimo 1 texto
  include_scores?: boolean;
}

export interface NLPResult {
  text: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  score?: number;
  confidence?: number;
}

export interface NLPAnalyzeResponse {
  total_texts: number;
  positive_count: number;
  negative_count: number;
  neutral_count: number;
  average_score?: number;
  results: NLPResult[];
}

// Tipos derivados para la UI del frontend
export interface DataPoint {
  date: string;
  actual: number | null;
  forecast: number | null;
  lower_bound: number | null;
  upper_bound: number | null;
}

export interface ForecastInsights {
  trend: 'upward' | 'downward' | 'stable';
  growth_percentage: number;
  next_peak: string;
  recommendation: string;
}

export interface ForecastMetadata {
  model: string;
  last_trained: string;
  currency: string;
  metrics: {
    mae: number;
    rmse: number;
    confidence_score: number;
  };
}

export interface ForecastResponse {
  status: string;
  metadata: ForecastMetadata;
  insights: ForecastInsights;
  data_series: DataPoint[];
}

export interface UploadResponse {
  status: string;
  message: string;
  filename: string;
  rows_processed: number;
}
