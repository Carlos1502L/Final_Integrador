export default function LoadingSpinner({ text = 'Cargando...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-4 border-[#E0E8E2] border-t-[#0A6E53] rounded-full animate-spin" />
      <p className="mt-3 text-sm bg-gradient-to-r from-[#0A6E53] via-[#14997A] to-[#04332D] bg-clip-text text-transparent font-medium">{text}</p>
    </div>
  );
}
