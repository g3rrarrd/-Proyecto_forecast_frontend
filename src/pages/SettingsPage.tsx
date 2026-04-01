// pages/SettingsPage.tsx
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Database, Bell, Palette, Key } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Configuración</h1>
        <p className="text-muted-foreground mt-1">
          Administra las preferencias de la aplicación
        </p>
      </div>

      {/* API Configuration */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            <CardTitle>Conexión al Backend</CardTitle>
          </div>
          <CardDescription>
            Configura la URL de la API de FastAPI
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              API Base URL
            </label>
            <input
              type="text"
              defaultValue="http://localhost:8000"
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="success">Conectado</Badge>
            <span className="text-sm text-muted-foreground">
              Última conexión: hace 2 minutos
            </span>
          </div>
          <Button>Guardar Cambios</Button>
        </CardContent>
      </Card>

      {/* Model Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" />
            <CardTitle>Configuración del Modelo</CardTitle>
          </div>
          <CardDescription>
            Parámetros del modelo de Prophet
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Intervalo de Confianza
              </label>
              <select className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm">
                <option value="0.80">80%</option>
                <option value="0.90">90%</option>
                <option value="0.95" selected>95%</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Modelo
              </label>
              <select className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm">
                <option value="prophet">Prophet (Facebook)</option>
                <option value="arima">ARIMA</option>
                <option value="exponential">Exponential Smoothing</option>
              </select>
            </div>
          </div>
          <Button>Actualizar Modelo</Button>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-primary" />
            <CardTitle>Notificaciones</CardTitle>
          </div>
          <CardDescription>
            Configura las alertas del sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">
                Notificar cuando el pronóstico esté listo
              </p>
              <p className="text-xs text-muted-foreground">
                Recibe una alerta cuando el modelo termine de procesar
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-primary" />
            <CardTitle>Apariencia</CardTitle>
          </div>
          <CardDescription>
            Personaliza la interfaz de la aplicación
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Tema
            </label>
            <select className="w-full h-10 px-3 rounded-md border border-input bg-background text-foreground text-sm">
              <option value="dark">Oscuro</option>
              <option value="light">Claro</option>
              <option value="system">Sistema</option>
            </select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;
