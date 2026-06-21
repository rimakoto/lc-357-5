import ImageUploader from '@/components/ImageUploader';
import ControlPanel from '@/components/ControlPanel';
import AsciiPreview from '@/components/AsciiPreview';
import ActionButtons from '@/components/ActionButtons';
import { useAsciiStore } from '@/store/useAsciiStore';
import { Sparkles, Shield, Paintbrush } from 'lucide-react';

export default function Home() {
  const imageUrl = useAsciiStore((state) => state.imageUrl);
  const brushMode = useAsciiStore((state) => state.brushMode);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,255,136,0.08),transparent_50%)] pointer-events-none" />
      
      <div className="relative max-w-7xl mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-8 md:mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-emerald-400">字符艺术生成器</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-3 bg-gradient-to-r from-white via-gray-200 to-emerald-300 bg-clip-text text-transparent">
            ASCII Art Generator
          </h1>
          <p className="text-gray-400 text-base md:text-lg max-w-xl mx-auto">
            上传图片，一键生成创意字符画
          </p>
        </header>

        <div className="grid lg:grid-cols-[360px_1fr] gap-6 md:gap-8">
          <div className="space-y-6">
            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-5 shadow-xl">
              <ImageUploader />
            </div>

            {imageUrl && (
              <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-5 shadow-xl">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  原始图片
                </label>
                <div className="relative rounded-lg overflow-hidden bg-gray-800">
                  <img
                    src={imageUrl}
                    alt="原始图片"
                    className="w-full h-auto max-h-48 object-contain"
                  />
                </div>
              </div>
            )}

            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-5 shadow-xl">
              <h3 className="text-sm font-medium text-gray-300 mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                参数调整
              </h3>
              <ControlPanel />
            </div>

            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-4 shadow-xl">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-gray-300">100% 本地处理</p>
                  <p className="text-xs text-gray-500 mt-1">
                    所有处理都在浏览器中完成，图片不会上传到任何服务器
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl p-5 shadow-xl flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${brushMode !== 'none' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'}`} />
                {brushMode !== 'none' ? '涂抹增强区域' : '字符画预览'}
              </h3>
              {brushMode !== 'none' && (
                <span className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 px-2 py-1 rounded-full border border-amber-500/20">
                  <Paintbrush className="w-3 h-3" />
                  {brushMode === 'brush' ? '画笔模式' : '擦除模式'}
                </span>
              )}
            </div>
            <div className="flex-1 min-h-[400px] lg:min-h-[500px]">
              <AsciiPreview />
            </div>
            <div className="mt-5 pt-5 border-t border-gray-800">
              <ActionButtons />
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-600 text-sm">
          <p>用字符画出创意 · Made with ASCII</p>
        </footer>
      </div>
    </div>
  );
}
