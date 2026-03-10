import { NextResponse } from "next/server";
import { exec } from "child_process";

export async function POST() {
  try {
    const platform = process.platform;

    if (platform === "win32") {
      // Windowsの場合: Windows Terminalまたはcmdを起動
      exec('start cmd.exe /K "echo ノートさん ターミナル && echo claude コマンドでClaude Codeを起動できます"');
    } else if (platform === "darwin") {
      // macOSの場合: Terminal.appを起動
      exec('open -a Terminal');
    } else {
      // Linuxの場合: よく使われるターミナルエミュレータを試行
      exec('x-terminal-emulator || gnome-terminal || xterm');
    }

    return NextResponse.json({ success: true, message: "ターミナルを起動しました" });
  } catch {
    return NextResponse.json(
      { error: "ターミナルの起動に失敗しました" },
      { status: 500 }
    );
  }
}
