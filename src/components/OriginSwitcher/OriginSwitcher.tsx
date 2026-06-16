import { useLabStore } from '@/store/useLabStore';

export default function OriginSwitcher() {
  const origins = useLabStore((s) => s.origins);
  const visibleOriginIds = useLabStore((s) => s.visibleOriginIds);
  const toggleOrigin = useLabStore((s) => s.toggleOrigin);

  return (
    <div className="flex flex-wrap gap-2">
      {origins.map((origin) => {
        const isActive = visibleOriginIds.includes(origin.id);
        return (
          <button
            key={origin.id}
            onClick={() => toggleOrigin(origin.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
              isActive
                ? 'text-white shadow-lg scale-105'
                : 'bg-coffee-card/50 text-coffee-text/60 hover:text-coffee-text border border-coffee-border/50 hover:border-coffee-border'
            }`}
            style={
              isActive
                ? { backgroundColor: origin.color, boxShadow: `0 4px 20px ${origin.color}50` }
                : {}
            }
          >
            <span
              className={`w-2 h-2 rounded-full transition-all ${
                isActive ? 'bg-white' : ''
              }`}
              style={!isActive ? { backgroundColor: origin.color } : {}}
            />
            {origin.name}
          </button>
        );
      })}
    </div>
  );
}
