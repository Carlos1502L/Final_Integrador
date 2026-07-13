import { COLORS } from '../../../theme';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line,
} from 'recharts';

const { accent: ACCENT, darkGreen: DARK_GREEN, subtitle: SUBTITLE, chartPalette } = COLORS;

function EmptyMessage({ text }) {
  return <p className="text-sm text-center py-8" style={{ color: SUBTITLE }}>{text}</p>;
}

export default function DashboardCharts({ statusData, monthlyData }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 pb-6">
      <div className="bg-white rounded-3xl shadow-md p-6">
        <h2 className="font-semibold mb-4" style={{ color: DARK_GREEN }}>Ordenes por Estado</h2>
        {statusData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {statusData.map((_, index) => (
                  <Cell key={index} fill={chartPalette[index % chartPalette.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyMessage text="Sin datos" />
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-md p-6">
        <h2 className="font-semibold mb-4" style={{ color: DARK_GREEN }}>Distribucion de Estados</h2>
        {statusData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={90}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {statusData.map((_, index) => (
                  <Cell key={index} fill={chartPalette[index % chartPalette.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <EmptyMessage text="Sin datos" />
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-md p-6 lg:col-span-2">
        <h2 className="font-semibold mb-4" style={{ color: DARK_GREEN }}>Ventas por Mes</h2>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => [`S/ ${Number(value).toFixed(2)}`, 'Total']} />
              <Line type="monotone" dataKey="total" stroke={ACCENT} strokeWidth={2} dot={{ r: 4, fill: ACCENT }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <EmptyMessage text="Sin datos de ventas" />
        )}
      </div>
    </div>
  );
}
