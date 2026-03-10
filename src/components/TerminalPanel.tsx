"use client";

import Button from "./ui/Button";

export default function TerminalPanel() {
  const handleOpenTerminal = async () => {
    try {
      await fetch("/api/terminal", { method: "POST" });
    } catch {
      // ターミナルが開けなくてもエラーは無視（ブラウザからは直接開けない場合がある）
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-4 py-3">
        <h2 className="text-lg font-bold">ターミナル</h2>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
        <div className="text-center text-gray-500 space-y-2">
          <p className="text-5xl">🖥</p>
          <p className="text-lg font-medium">ターミナルを開いてClaude Codeを操作</p>
          <p className="text-sm">
            システムターミナルを起動して、Claude Codeなどの
            CLIツールを使うことができます。
          </p>
        </div>
        <Button size="lg" onClick={handleOpenTerminal}>
          ターミナルを開く
        </Button>
        <div className="mt-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-600 max-w-md w-full">
          <p className="font-medium mb-2">使い方：</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>上のボタンでターミナルを起動</li>
            <li><code className="bg-gray-200 px-1 py-0.5 rounded">claude</code> コマンドでClaude Codeを起動</li>
            <li>AIと対話しながらコードや記事を作成</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
