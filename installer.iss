; Сценарий Inno Setup для Tabletop Assistant
[Setup]
AppId={{TabletopAssistant}
AppName=Tabletop Assistant
AppVersion=1.0.0
AppPublisher=Your Company
AppPublisherURL=https://yourwebsite.com
AppSupportURL=https://yourwebsite.com
AppUpdatesURL=https://yourwebsite.com
DefaultDirName={autopf}\Tabletop Assistant
DefaultGroupName=Tabletop Assistant
UninstallDisplayIcon={app}\Tabletop Assistant.exe
Compression=lzma2
SolidCompression=yes
OutputDir=installer
OutputBaseFilename=TabletopAssistant_Setup
Uninstallable=yes
CreateUninstallRegKey=yes
PrivilegesRequired=admin

[Files]
; Копируем все файлы из папки win-unpacked в папку установки
Source: "release\win-unpacked\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
; Ярлык в меню "Пуск"
Name: "{group}\Tabletop Assistant"; Filename: "{app}\Tabletop Assistant.exe"
; Ярлык на рабочем столе
Name: "{commondesktop}\Tabletop Assistant"; Filename: "{app}\Tabletop Assistant.exe"

[Run]
; Запускаем приложение после установки (опционально)
Filename: "{app}\Tabletop Assistant.exe"; Description: "Запустить Tabletop Assistant"; Flags: postinstall nowait skipifsilent