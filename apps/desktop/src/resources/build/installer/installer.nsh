; Stops whatever still runs from the install folder before files are replaced.
;
; electron-builder's own check counts processes with `(...).Count`, which is
; empty in Windows PowerShell 5.1 when there is exactly one. The terminal
; daemon outlives the window, so an update usually finds just that one, skips
; it, and then fails because its files are locked.

; electron-builder only declares these when there is no custom check.
!include "getProcessInfo.nsh"
Var pid

!macro customCheckAppRunning
  !insertmacro IS_POWERSHELL_AVAILABLE
  !insertmacro _CHECK_APP_RUNNING

  ; .NET types instead of cmdlets: an installer started from PowerShell 7
  ; inherits its PSModulePath, and then 5.1 cannot load Get-CimInstance.
  nsExec::Exec `"$PowerShellPath" -NoProfile -NonInteractive -C "foreach ($$w in ([wmisearcher]'SELECT ProcessId, ExecutablePath FROM Win32_Process').Get()) { if ($$w.ExecutablePath -and $$w.ExecutablePath.StartsWith('$INSTDIR\', 'CurrentCultureIgnoreCase')) { try { $$p = [Diagnostics.Process]::GetProcessById($$w.ProcessId); $$p.Kill(); [void]$$p.WaitForExit(10000) } catch {} } }"`
  Pop $0
!macroend
