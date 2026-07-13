import { useState, useEffect } from 'react';
import { productsAPI, ordersAPI } from '../../api/endpoints';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBoundary from '../../components/ErrorBoundary';
import DashboardKpis from './components/DashboardKpis';
import DashboardCharts from './components/DashboardCharts';
import { COLORS } from '../../theme';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const { accent: ACCENT, darkGreen: DARK_GREEN, subtitle: SUBTITLE, pageBg: PAGE_BG } = COLORS;

const STATUS_LABELS = {
  ORDEN_RECIBIDA: 'Orden Recibida',
  EN_CAMINO: 'En Camino',
  RECIBIDO: 'Recibido',
  CANCELADO: 'Cancelado',
};

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    Promise.all([
      productsAPI.getAll().catch(() => ({ data: [] })),
      ordersAPI.getAll().catch(() => ({ data: [] })),
    ]).then(([prodRes, ordRes]) => {
      setProducts(prodRes.data?.data || prodRes.data || []);
      setOrders(ordRes.data?.data || ordRes.data || []);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Cargando dashboard..." />;

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELADO')
    .reduce((sum, o) => sum + Number(o.total), 0);

  const totalProfit = orders
    .filter((o) => o.status !== 'CANCELADO')
    .reduce((sum, o) => {
      const orderProfit = (o.items || []).reduce((itemSum, item) => {
        const profit = (item.unitPrice || 0) - (item.purchasePrice || 0);
        return itemSum + profit * (item.quantity || 0);
      }, 0);
      return sum + orderProfit;
    }, 0);

  const totalStock = products.reduce((sum, p) => sum + (p.stock || 0), 0);

  const monthlyData = orders
    .filter((o) => o.status !== 'CANCELADO')
    .reduce((acc, o) => {
      const month = new Date(o.createdAt).toLocaleString('es-PE', { month: 'short', year: '2-digit' });
      const existing = acc.find((d) => d.month === month);
      if (existing) {
        existing.total += Number(o.total);
        existing.ordenes += 1;
      } else {
        acc.push({ month, total: Number(o.total), ordenes: 1 });
      }
      return acc;
    }, []);

  const productSales = orders
    .filter((o) => o.status !== 'CANCELADO')
    .reduce((acc, o) => {
      (o.items || []).forEach((item) => {
        const existing = acc.find((a) => a.productId === item.productId);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += (item.unitPrice || 0) * item.quantity;
        } else {
          acc.push({
            productId: item.productId,
            name: item.productName || `Producto #${item.productId}`,
            quantity: item.quantity,
            revenue: (item.unitPrice || 0) * item.quantity,
          });
        }
      });
      return acc;
    }, [])
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  const kpis = [
    { label: 'Productos', value: products.length },
    { label: 'Stock Total', value: totalStock },
    { label: 'Ordenes', value: orders.length },
    { label: 'Ventas totales', value: `S/ ${totalRevenue.toFixed(2)}` },
    { label: 'Ganancia real', value: `S/ ${totalProfit.toFixed(2)}` },
  ];

  const ordenesEstado = statusData.map((s) => ({
    estado: STATUS_LABELS[s.name] || s.name,
    cantidad: s.value,
    porcentaje: orders.length > 0 ? `${((s.value / orders.length) * 100).toFixed(1)}%` : '0%',
  }));

  const ventasMes = monthlyData.map((m) => ({
    mes: m.month,
    ordenes: m.ordenes,
    total: m.total.toFixed(2),
  }));

  const topProductos = productSales.map((p, i) => ({
    rank: `#${i + 1}`,
    nombre: p.name,
    unidades: p.quantity,
    ingresos: p.revenue.toFixed(2),
  }));

  const reportData = {
    fecha: new Date().toLocaleString('es-PE', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }),
    productosTotales: products.length,
    stockTotal: totalStock,
    ordenesTotales: orders.length,
    ventasTotales: totalRevenue.toFixed(2),
    gananciaReal: totalProfit.toFixed(2),
    ordenesEstado,
    ventasMes,
    topProductos,
  };

  const exportPDF = async () => {
    setExporting(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const W = pdf.internal.pageSize.getWidth();
      let y = 15;

      const drawHeader = () => {
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(22);
        pdf.setTextColor(15, 118, 110);
        pdf.text('StockLink', 15, y + 2);
        pdf.setFontSize(11);
        pdf.setTextColor(71, 85, 105);
        pdf.text('REPORTE DE DASHBOARD', W - 15, y + 2, { align: 'right' });
        pdf.setFontSize(7);
        pdf.setTextColor(100, 116, 139);
        pdf.text(reportData.fecha, W - 15, y + 8, { align: 'right' });
        y += 12;
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.5);
        pdf.line(15, y, W - 15, y);
        y += 8;
      };

      const sectionTitle = (title) => {
        y += 4;
        pdf.setFillColor(15, 118, 110);
        pdf.rect(15, y - 4, 3, 7, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.setTextColor(30, 41, 59);
        pdf.text(title, 21, y + 1);
        y += 8;
      };

      const ensureSpace = (needed) => {
        if (y + needed > 280) { pdf.addPage(); y = 15; }
      };

      drawHeader();
      sectionTitle('Resumen General');
      autoTable(pdf, {
        startY: y, head: [],
        body: [[
          ['Productos Totales', String(reportData.productosTotales)],
          ['Stock Total', String(reportData.stockTotal)],
          ['Ordenes Totales', String(reportData.ordenesTotales)],
        ]],
        theme: 'plain',
        styles: { fontSize: 8, cellPadding: 4, halign: 'center' },
        columnStyles: { 0: { fontStyle: 'bold', textColor: [100, 116, 139], cellWidth: 60 }, 1: { fontStyle: 'bold', textColor: [100, 116, 139], cellWidth: 60 }, 2: { fontStyle: 'bold', textColor: [100, 116, 139], cellWidth: 60 } },
        margin: { left: 15, right: 15 }, tableWidth: W - 30,
      });
      y = pdf.lastAutoTable.finalY + 4;

      autoTable(pdf, {
        startY: y, head: [],
        body: [[
          { content: 'Ventas Totales', styles: { fontStyle: 'bold', textColor: [100, 116, 139] } },
          { content: `S/ ${reportData.ventasTotales}`, styles: { fontStyle: 'bold', textColor: [15, 118, 110] } },
          { content: 'Ganancia Real', styles: { fontStyle: 'bold', textColor: [100, 116, 139] } },
          { content: `S/ ${reportData.gananciaReal}`, styles: { fontStyle: 'bold', textColor: [16, 185, 129] } },
        ]],
        theme: 'plain',
        styles: { fontSize: 8, cellPadding: 4, halign: 'center', lineColor: [226, 232, 240], lineWidth: 0.3 },
        margin: { left: 15, right: 15 }, tableWidth: W - 30,
      });
      y = pdf.lastAutoTable.finalY + 4;

      sectionTitle('Ordenes por Estado');
      if (ordenesEstado.length > 0) {
        autoTable(pdf, {
          startY: y, head: [['Estado', 'Cantidad', '% del Total']],
          body: ordenesEstado.map((o) => [o.estado, String(o.cantidad), o.porcentaje]),
          theme: 'grid', headStyles: { fillColor: [30, 41, 59], fontSize: 8, halign: 'center' },
          styles: { fontSize: 8, cellPadding: 3 },
          columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right', fontStyle: 'bold' } },
          margin: { left: 15, right: 15 }, tableWidth: W - 30,
        });
        y = pdf.lastAutoTable.finalY + 4;
      }

      sectionTitle('Ventas por Mes');
      if (ventasMes.length > 0) {
        autoTable(pdf, {
          startY: y, head: [['Mes', 'Ordenes', 'Total Ventas']],
          body: ventasMes.map((m) => [m.mes, String(m.ordenes), `S/ ${m.total}`]),
          theme: 'grid', headStyles: { fillColor: [30, 41, 59], fontSize: 8, halign: 'center' },
          styles: { fontSize: 8, cellPadding: 3 },
          columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right', fontStyle: 'bold', textColor: [15, 118, 110] } },
          margin: { left: 15, right: 15 }, tableWidth: W - 30,
        });
        y = pdf.lastAutoTable.finalY + 4;
      }

      ensureSpace(30 + topProductos.length * 7);
      sectionTitle('Top Productos por Ingresos');
      if (topProductos.length > 0) {
        autoTable(pdf, {
          startY: y, head: [['Rank', 'Producto', 'Unidades', 'Ingresos']],
          body: topProductos.map((p) => [p.rank, p.nombre, String(p.unidades), `S/ ${p.ingresos}`]),
          theme: 'grid', headStyles: { fillColor: [30, 41, 59], fontSize: 8, halign: 'center' },
          styles: { fontSize: 8, cellPadding: 3 },
          columnStyles: { 0: { halign: 'center', fontStyle: 'bold', textColor: [100, 116, 139] }, 2: { halign: 'center' }, 3: { halign: 'right', fontStyle: 'bold', textColor: [15, 118, 110] } },
          margin: { left: 15, right: 15 }, tableWidth: W - 30,
        });
      }

      pdf.save(`stocklink-reporte-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (err) {
      console.error('Error al exportar PDF:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <ErrorBoundary>
    <div className="min-h-screen rounded-2xl" style={{ backgroundColor: PAGE_BG }}>
      <div className="px-4 md:px-6 pt-6 pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold" style={{ color: DARK_GREEN }}>Dashboard</h1>
          <button
            onClick={exportPDF}
            disabled={exporting}
            className="flex items-center justify-center gap-2 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: ACCENT, boxShadow: `0 4px 14px ${ACCENT}40` }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            {exporting ? 'Exportando...' : 'Exportar PDF'}
          </button>
        </div>
        <DashboardKpis kpis={kpis} />
      </div>
      <DashboardCharts statusData={statusData} monthlyData={monthlyData} />
    </div>
    </ErrorBoundary>
  );
}
