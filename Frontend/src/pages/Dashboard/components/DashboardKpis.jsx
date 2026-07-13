import { COLORS } from '../../../theme';

const { accent: ACCENT, subtitle: SUBTITLE } = COLORS;

export default function DashboardKpis({ kpis }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4 mb-8">
      {kpis.map((kpi) => (
        <div key={kpi.label} className="bg-white rounded-2xl sm:rounded-3xl shadow-md p-3 sm:p-5 hover:shadow-lg transition-shadow">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3" style={{ backgroundColor: `${ACCENT}18` }}>
            <span className="font-bold text-sm sm:text-lg" style={{ color: ACCENT }}>{kpi.value?.toString().charAt(0)}</span>
          </div>
          <p className="text-xs sm:text-sm" style={{ color: SUBTITLE }}>{kpi.label}</p>
          <p className="text-lg sm:text-2xl font-bold" style={{ color: ACCENT }}>{kpi.value}</p>
        </div>
      ))}
    </div>
  );
}
