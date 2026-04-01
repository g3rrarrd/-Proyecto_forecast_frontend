// hooks/useForecast.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { forecastAPI, datasetsAPI, dashboardAPI, nlpAPI, healthAPI } from '../services/api';
import type {
  ForecastResultResponse,
  ForecastRunRequest,
  TaskStatusResponse,
  DatasetUploadResponse,
  Dataset,
  DashboardSummaryResponse,
  NLPAnalyzeRequest,
  NLPAnalyzeResponse,
} from '../types/forecast';

// =====================
// Dataset Hooks
// =====================

export const useUploadDataset = () => {
  const queryClient = useQueryClient();

  return useMutation<DatasetUploadResponse, Error, File>({
    mutationFn: (file: File) => datasetsAPI.upload(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] });
    },
  });
};

export const useDatasets = () => {
  return useQuery<Dataset[], Error>({
    queryKey: ['datasets'],
    queryFn: () => datasetsAPI.list(),
  });
};

export const useDataset = (id: number | null, enabled: boolean = true) => {
  return useQuery<Dataset, Error>({
    queryKey: ['dataset', id],
    queryFn: () => datasetsAPI.getById(id!),
    enabled: enabled && id !== null,
  });
};

export const useDeleteDataset = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: (id: number) => datasetsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['datasets'] });
    },
  });
};

// =====================
// Forecast Hooks
// =====================

export const useRunForecast = () => {
  return useMutation<ForecastResultResponse, Error, ForecastRunRequest>({
    mutationFn: (data: ForecastRunRequest) => forecastAPI.run(data),
  });
};

export const useForecast = (id: number | null, enabled: boolean = true) => {
  return useQuery<ForecastResultResponse, Error>({
    queryKey: ['forecast', id],
    queryFn: () => forecastAPI.getById(id!),
    enabled: enabled && id !== null,
  });
};

export const useForecastStatus = (id: number | null, enabled: boolean = true) => {
  return useQuery<TaskStatusResponse, Error>({
    queryKey: ['forecast-status', id],
    queryFn: () => forecastAPI.getStatus(id!),
    enabled: enabled && id !== null,
    refetchInterval: 2000, // Poll every 2 seconds
    retry: false,
  });
};

export const useDeleteForecast = () => {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: (id: number) => forecastAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forecasts'] });
    },
  });
};

// =====================
// Dashboard Hooks
// =====================

export const useDashboardSummary = () => {
  return useQuery<DashboardSummaryResponse, Error>({
    queryKey: ['dashboard-summary'],
    queryFn: () => dashboardAPI.getSummary(),
  });
};

// =====================
// NLP Hooks
// =====================

export const useNLPAnalyze = () => {
  return useMutation<NLPAnalyzeResponse, Error, NLPAnalyzeRequest>({
    mutationFn: (data: NLPAnalyzeRequest) => nlpAPI.analyze(data),
  });
};

export const useNLPHealth = () => {
  return useQuery<{ status: string; service: string; model?: string }, Error>({
    queryKey: ['nlp-health'],
    queryFn: () => nlpAPI.health(),
  });
};

// =====================
// Health Check Hooks
// =====================

export const useHealthCheck = () => {
  return useQuery<{ name: string; version: string }, Error>({
    queryKey: ['health'],
    queryFn: () => healthAPI.check(),
  });
};

export default {
  useUploadDataset,
  useDatasets,
  useDataset,
  useDeleteDataset,
  useRunForecast,
  useForecast,
  useForecastStatus,
  useDeleteForecast,
  useDashboardSummary,
  useNLPAnalyze,
  useNLPHealth,
  useHealthCheck,
};
