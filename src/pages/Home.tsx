import { Coffee, Sparkles } from 'lucide-react';
import ExtractionChart from '@/components/Chart/ExtractionChart';
import FlavorRanking from '@/components/FlavorRanking/FlavorRanking';
import OriginSwitcher from '@/components/OriginSwitcher/OriginSwitcher';
import ControlPanel from '@/components/ControlPanel/ControlPanel';

export default function Home() {
  return (
    <div className="min-h-screen bg-coffee-bg relative overflow-hidden">
      <div className="absolute inset-0 bg-noise pointer-events-none" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        <header className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Coffee className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-serif text-coffee-text tracking-tight">
                萃取曲线实验台
              </h1>
              <p className="text-coffee-text/60 text-sm">
                Manner 培训吧台 · 酸苦平衡可视化研究
              </p>
            </div>
          </div>
        </header>

        <div className="mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <OriginSwitcher />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div
              className="bg-coffee-card rounded-2xl p-6 border border-coffee-border shadow-xl animate-slide-up"
              style={{ animationDelay: '0.2s' }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold font-serif text-coffee-text">
                    风味-时间曲线
                  </h2>
                  <p className="text-sm text-coffee-text/50 mt-1">
                    拖拽控制点调整萃取时长，实时预测风味变化
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs text-coffee-text/40">
                  <Sparkles className="w-3 h-3" />
                  线性插值预测
                </div>
              </div>
              <ExtractionChart />
            </div>

            <div
              className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up"
              style={{ animationDelay: '0.3s' }}
            >
              <div className="bg-coffee-card rounded-xl p-4 border border-coffee-border">
                <div className="text-coffee-text/50 text-xs mb-1">埃塞俄比亚</div>
                <div className="text-2xl font-bold text-orange-500">92℃</div>
                <div className="text-coffee-text/60 text-xs mt-1">标准水温 · 90秒</div>
              </div>
              <div className="bg-coffee-card rounded-xl p-4 border border-coffee-border">
                <div className="text-coffee-text/50 text-xs mb-1">哥伦比亚</div>
                <div className="text-2xl font-bold text-blue-500">88℃</div>
                <div className="text-coffee-text/60 text-xs mt-1">标准水温 · 105秒</div>
              </div>
              <div className="bg-coffee-card rounded-xl p-4 border border-coffee-border">
                <div className="text-coffee-text/50 text-xs mb-1">实验台</div>
                <div className="text-2xl font-bold text-coffee-text">5 产地</div>
                <div className="text-coffee-text/60 text-xs mt-1">历史 CSV 数据集</div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div
              className="animate-slide-up"
              style={{ animationDelay: '0.4s' }}
            >
              <ControlPanel />
            </div>
            <div
              className="animate-slide-up"
              style={{ animationDelay: '0.5s' }}
            >
              <FlavorRanking />
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-coffee-text/30 text-xs animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <p>基于历史杯测数据的线性插值模拟 · 仅供培训参考</p>
        </footer>
      </div>
    </div>
  );
}