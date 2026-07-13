import '../../../styles/stocklink-report.css';
import { COLORS } from '../../../theme';

const STATUS_LABELS = {
  ORDEN_RECIBIDA: 'Orden Recibida',
  EN_CAMINO: 'En Camino',
  RECIBIDO: 'Recibido',
  CANCELADO: 'Cancelado',
};

export default function StockLinkReport({ data }) {
  const {
    fecha,
    productosTotales = 0,
    stockTotal = 0,
    ordenesTotales = 0,
    ventasTotales = '0.00',
    gananciaReal = '0.00',
    ordenesEstado = [],
    ventasMes = [],
    topProductos = [],
  } = data || {};

  return (
    <div className="sl-report" id="sl-report">
      <table className="sl-header-table">
        <tbody>
          <tr>
            <td className="sl-header-logo">Stock<span>Link</span></td>
            <td className="sl-header-title">
              Reporte de Dashboard
              <div className="sl-header-meta">Generado: {fecha}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="sl-section-title">Resumen General</div>
      <table className="sl-kpi-table">
        <tbody>
          <tr>
            <td width="33%">
              <div className="sl-kpi-card">
                <div className="sl-kpi-label">Productos Totales</div>
                <div className="sl-kpi-value">{productosTotales}</div>
              </div>
            </td>
            <td width="33%">
              <div className="sl-kpi-card">
                <div className="sl-kpi-label">Stock Total</div>
                <div className="sl-kpi-value">{stockTotal}</div>
              </div>
            </td>
            <td width="33%">
              <div className="sl-kpi-card">
                <div className="sl-kpi-label">Ordenes Totales</div>
                <div className="sl-kpi-value">{ordenesTotales}</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <table className="sl-kpi-table" style={{ marginTop: '-10px' }}>
        <tbody>
          <tr>
            <td width="50%">
              <div className="sl-kpi-card" style={{ borderLeft: `4px solid ${COLORS.midGreen}` }}>
                <div className="sl-kpi-label">Ventas Totales</div>
                <div className="sl-kpi-value sl-highlight">S/ {parseFloat(ventasTotales).toFixed(2)}</div>
              </div>
            </td>
            <td width="50%">
              <div className="sl-kpi-card" style={{ borderLeft: `4px solid ${COLORS.accent}` }}>
                <div className="sl-kpi-label">Ganancia Real</div>
                <div className="sl-kpi-value" style={{ color: COLORS.accent }}>S/ {parseFloat(gananciaReal).toFixed(2)}</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <table className="sl-layout-table">
        <tbody>
          <tr>
            <td className="sl-layout-cell" style={{ paddingRight: '10px' }}>
              <div className="sl-section-title">Ordenes por Estado</div>
              <table className="sl-data-table">
                <thead>
                  <tr>
                    <th>Estado</th>
                    <th className="sl-text-center">Cantidad</th>
                    <th className="sl-text-right">% del Total</th>
                  </tr>
                </thead>
                <tbody>
                  {ordenesEstado.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <span className={`sl-badge ${item.estado.toLowerCase().includes('cancel') ? 'sl-badge-danger' : 'sl-badge-success'}`}>
                          {item.estado}
                        </span>
                      </td>
                      <td className="sl-text-center">{item.cantidad}</td>
                      <td className="sl-text-right" style={{ fontWeight: '600' }}>{item.porcentaje}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>

            <td className="sl-layout-cell" style={{ paddingLeft: '10px' }}>
              <div className="sl-section-title">Ventas por Mes</div>
              <table className="sl-data-table">
                <thead>
                  <tr>
                    <th>Mes</th>
                    <th className="sl-text-center">Ordenes</th>
                    <th className="sl-text-right">Total Ventas</th>
                  </tr>
                </thead>
                <tbody>
                  {ventasMes.map((item, index) => (
                    <tr key={index}>
                      <td>{item.mes}</td>
                      <td className="sl-text-center">{item.ordenes}</td>
                      <td className="sl-text-right" style={{ fontWeight: '600', color: COLORS.midGreen }}>
                        S/ {parseFloat(item.total).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="sl-section-title">Top Productos por Ingresos</div>
      <table className="sl-data-table">
        <thead>
          <tr>
            <th width="10%">Rank</th>
            <th>Producto</th>
            <th className="sl-text-center" width="25%">Unidades Vendidas</th>
            <th className="sl-text-right" width="25%">Ingresos Totales</th>
          </tr>
        </thead>
        <tbody>
          {topProductos.map((prod, index) => (
            <tr key={index}>
              <td className="sl-text-center" style={{ fontWeight: 'bold', color: COLORS.subtitle }}>{prod.rank}</td>
              <td style={{ fontWeight: '600' }}>{prod.nombre}</td>
              <td className="sl-text-center">{prod.unidades}</td>
              <td className="sl-text-right" style={{ fontWeight: '600', color: COLORS.midGreen }}>
                S/ {parseFloat(prod.ingresos).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
