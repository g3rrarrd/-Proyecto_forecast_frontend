import React, { useState, useCallback } from 'react';
import { useUploadDataset, useDatasets } from '../hooks/useForecast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { UploadCloud, FileText, CheckCircle, XCircle, Loader2, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';

// El backend espera columnas 'ds' (fecha) y 'y' (valor numérico)
const REQUIRED_COLUMNS = ['ds', 'y'];

export const UploadPage: React.FC = () => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<{
    isValid: boolean;
    error?: string;
    columns?: string[];
    rows?: number;
  } | null>(null);

  const uploadMutation = useUploadDataset();
  const { data: datasets, isLoading } = useDatasets();

  const validateCSV = useCallback((file: File): Promise<{
    isValid: boolean;
    error?: string;
    columns?: string[];
    rows?: number;
  }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n').filter((line) => line.trim());
          const headers = lines[0].toLowerCase().split(',').map((h) => h.trim());

          const missingColumns = REQUIRED_COLUMNS.filter(
            (col) => !headers.includes(col.toLowerCase())
          );

          if (missingColumns.length > 0) {
            resolve({
              isValid: false,
              error: `Columnas faltantes: ${missingColumns.join(', ')}. El backend requiere: ${REQUIRED_COLUMNS.join(', ')}`,
            });
          } else {
            resolve({
              isValid: true,
              columns: headers,
              rows: lines.length - 1, // Exclude header
            });
          }
        } catch {
          resolve({
            isValid: false,
            error: 'Error al leer el archivo CSV',
          });
        }
      };
      reader.onerror = () => {
        resolve({
          isValid: false,
          error: 'Error al leer el archivo',
        });
      };
      reader.readAsText(file);
    });
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      setSelectedFile(file);
      const result = await validateCSV(file);
      setValidation(result);
    } else {
      setValidation({
        isValid: false,
        error: 'Por favor sube un archivo CSV válido',
      });
    }
  }, [validateCSV]);

  const handleFileInput = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const result = await validateCSV(file);
      setValidation(result);
    }
  }, [validateCSV]);

  const handleUpload = useCallback(() => {
    if (selectedFile && validation?.isValid) {
      uploadMutation.mutate(selectedFile, {
        onSuccess: (data) => {
          console.log('Upload successful:', data);
          setValidation(null);
          setSelectedFile(null);
        },
        onError: (error) => {
          console.error('Upload failed:', error);
        },
      });
    }
  }, [selectedFile, validation, uploadMutation]);

  const handleDeleteDataset = (id: number) => {
    // Implementar delete cuando esté disponible el hook
    console.log('Delete dataset:', id);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Cargar Datos</h1>
        <p className="text-muted-foreground mt-1">
          Sube tu archivo CSV para generar el pronóstico
        </p>
      </div>

      {/* Upload Section */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Archivo CSV</CardTitle>
          <CardDescription>
            El archivo debe contener las columnas: <code className="bg-muted px-1 rounded">{REQUIRED_COLUMNS.join(', ')}</code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className={cn(
              'relative border-2 border-dashed rounded-lg p-12 text-center transition-colors',
              dragActive
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-muted-foreground/50'
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".csv"
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={uploadMutation.isPending}
            />

            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <UploadCloud className="w-8 h-8 text-muted-foreground" />
              </div>

              <div>
                <p className="text-lg font-medium text-foreground">
                  Arrastra tu archivo CSV aquí
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  o haz clic para seleccionar
                </p>
              </div>

              {selectedFile && (
                <div className="flex items-center gap-2 mt-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">{selectedFile.name}</span>
                  <span className="text-xs text-muted-foreground">
                    ({(selectedFile.size / 1024).toFixed(2)} KB)
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Validation Status */}
          {validation && (
            <div className={cn(
              'mt-4 p-4 rounded-lg flex items-center gap-3',
              validation.isValid ? 'bg-green-500/10' : 'bg-destructive/10'
            )}>
              {validation.isValid ? (
                <CheckCircle className="w-5 h-5 text-green-500" />
              ) : (
                <XCircle className="w-5 h-5 text-destructive" />
              )}
              <div>
                <p className={cn(
                  'text-sm font-medium',
                  validation.isValid ? 'text-green-500' : 'text-destructive'
                )}>
                  {validation.isValid ? 'Archivo válido' : 'Archivo inválido'}
                </p>
                {validation.isValid ? (
                  <p className="text-xs text-muted-foreground mt-1">
                    {validation.rows} filas detectadas | Columnas: {validation.columns?.join(', ')}
                  </p>
                ) : (
                  <p className="text-xs text-destructive mt-1">{validation.error}</p>
                )}
              </div>
            </div>
          )}

          {/* Upload Button */}
          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedFile(null);
                setValidation(null);
              }}
              disabled={!selectedFile || uploadMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || !validation?.isValid || uploadMutation.isPending}
            >
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4 mr-2" />
                  Subir y Analizar
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Datasets List */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Datasets Subidos</CardTitle>
          <CardDescription>
            Tus archivos CSV disponibles para pronóstico
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : datasets && datasets.length > 0 ? (
            <div className="space-y-3">
              {datasets.map((dataset) => (
                <div
                  key={dataset.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg bg-card"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{dataset.filename}</p>
                      <p className="text-xs text-muted-foreground">
                        {dataset.row_count} filas | {dataset.ds_column} / {dataset.y_column}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {dataset.is_valid ? (
                      <Badge variant="success">Válido</Badge>
                    ) : (
                      <Badge variant="destructive">Inválido</Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteDataset(dataset.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No hay datasets subidos</p>
              <p className="text-sm mt-1">Sube un CSV para comenzar</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Formato Requerido</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Estructura del CSV:</h4>
              <code className="block bg-muted p-3 rounded text-sm text-muted-foreground">
                ds,y,sales<br />
                2024-01-01,1200,1200<br />
                2024-01-02,1350,1350<br />
                ...
              </code>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <p><strong>ds:</strong> Fecha en formato YYYY-MM-DD (columna requerida por Prophet)</p>
              <p><strong>y:</strong> Valor numérico a pronosticar (columna requerida por Prophet)</p>
              <p><strong>sales (opcional):</strong> Otras columnas adicionales serán ignoradas</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UploadPage;
