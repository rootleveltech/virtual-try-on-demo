export default function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-200">
      <div className="flex items-center gap-3">
        <span className="text-2xl font-black tracking-tight text-zinc-900 lowercase">
          dryrobe
        </span>
      </div>
      <h1 className="text-lg font-semibold text-zinc-700">Virtual Try-On</h1>
      <span className="text-xs font-medium text-zinc-400 uppercase tracking-widest">
        Demo
      </span>
    </header>
  );
}
