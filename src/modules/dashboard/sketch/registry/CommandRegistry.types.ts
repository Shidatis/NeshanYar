
/**
 * Command Registry Contracts
 *
 * Commandها مستقل از React، Zustand
 * و اجزای رابط کاربری هستند.
 */

export interface HistoryCommands {
    undo(): void;
    redo(): void;
    canUndo(): boolean;
    canRedo(): boolean;
}

export interface CommandContext {
    history: HistoryCommands;
    documentIO?: DocumentIOCommands;
  }
  
export interface CommandDefinition {
    readonly id: string;
    readonly label: string;
  
    canExecute(
      context: CommandContext
    ): boolean;
  
    execute(
      context: CommandContext
    ): void | Promise<void>;
}

/**
 * قرارداد سرویس‌های ورودی و خروجی سند.
 *
 * پیاده‌سازی واقعی File Picker،
 * SVG Processing و Export
 * در اینجا قرار نمی‌گیرد.
 */
export interface DocumentIOCommands {
    openDocument?: () => void | Promise<void>;
  
    importSvgIntoCurrentDocument?: (
    ) => void | Promise<void>;
  
    exportDocument?: () => void | Promise<void>;
}  