// hooks/useExportPDF.ts
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const useExportPDF = () => {
  const exportToPDF = async (elementId: string, filename: string = 'reporte.pdf') => {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        console.error('Element not found');
        return false;
      }

      // Crear canvas desde el elemento HTML
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0B1120',
      });

      const imgData = canvas.toDataURL('image/png');

      // Crear PDF
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(filename);

      return true;
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      return false;
    }
  };

  const exportChartToPDF = async (
    chartElementId: string,
    title: string,
    filename: string = 'forecast.pdf'
  ) => {
    try {
      const element = document.getElementById(chartElementId);
      if (!element) return false;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0B1120',
      });

      const imgData = canvas.toDataURL('image/png');

      // Crear PDF con tamaño A4
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;

      // Agregar título
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(18);
      pdf.setTextColor(255, 255, 255);
      pdf.text(title, margin, margin + 10);

      // Agregar subtítulo con fecha
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      pdf.setTextColor(150, 150, 150);
      const dateStr = new Date().toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      pdf.text(`Generado el ${dateStr}`, margin, margin + 18);

      // Calcular dimensiones para la imagen
      const imgWidth = pageWidth - (margin * 2);
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Agregar gráfico
      pdf.addImage(
        imgData,
        'PNG',
        margin,
        margin + 30,
        imgWidth,
        imgHeight
      );

      // Agregar footer
      pdf.setFontSize(8);
      pdf.setTextColor(100, 100, 100);
      pdf.text('Predictor-X - ML Forecasting Platform', pageWidth / 2, pageHeight - 10, {
        align: 'center',
      });

      pdf.save(filename);
      return true;
    } catch (error) {
      console.error('Error exporting chart to PDF:', error);
      return false;
    }
  };

  return { exportToPDF, exportChartToPDF };
};

export default useExportPDF;
