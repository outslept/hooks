import { useCallback, useEffect, useRef, useState } from "react";
import { useLatest } from "./useLatest";

export interface UseFileDialogOptions {
  /** Allow selecting multiple files (default: `true`) */
  multiple?: boolean;
  /** Accepted file types or extensions (default: `'*'`) */
  accept?: string;
  /** Media capture source (`'user'` or `'environment'`) for mobile devices */
  capture?: string;
  /** Allow selecting directories via `webkitdirectory` (default: `false`) */
  directory?: boolean;
  /** Reset previously selected files when opening the dialog (default: `false`) */
  reset?: boolean;
  /** Callback fired when files are selected */
  onChange?: (files: FileList | null) => void;
  /** Callback fired when the file dialog is canceled without selection */
  onCancel?: () => void;
}

export interface UseFileDialogReturn {
  /** Currently selected `FileList`, or `null` */
  files: FileList | null;
  /** Opens the native file picker dialog with optional per-call overrides */
  open: (localOptions?: Partial<UseFileDialogOptions>) => void;
  /** Clears the selected `files` state and resets the underlying file input */
  reset: () => void;
}

const DEFAULT_OPTIONS: Required<
  Pick<UseFileDialogOptions, "multiple" | "accept" | "directory" | "reset">
> = {
  multiple: true,
  accept: "*",
  directory: false,
  reset: false,
};

/**
 * Opens the native file selection dialog programmatically without rendering a visible `<input type="file">` element.
 *
 * @category Browser
 * @param options - File input attributes (`accept`, `multiple`, `directory`, `capture`) and callbacks
 * @returns Selected `files`, `open` trigger, and `reset` method
 *
 * @example
 * ```tsx
 * const { files, open, reset } = useFileDialog({ accept: 'image/*', multiple: false });
 * ```
 */
export function useFileDialog(options: UseFileDialogOptions = {}): UseFileDialogReturn {
  const [files, setFiles] = useState<FileList | null>(null);
  const inputRef: { current: HTMLInputElement | null } = useRef(null);
  const optionsRef = useLatest(options);
  const localOptionsRef: {
    current: Partial<UseFileDialogOptions> | undefined;
  } = useRef(undefined);

  const reset = useCallback(() => {
    setFiles(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }, []);

  const getOrCreateInput = useCallback((): HTMLInputElement | null => {
    if (typeof document === "undefined") {
      return null;
    }

    if (!inputRef.current) {
      const input = document.createElement("input");
      input.type = "file";

      input.onchange = (event: Event) => {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the handler is attached to the input created above, so its target is that input
        const target = event.target as HTMLInputElement;
        const selectedFiles = target.files;
        setFiles(selectedFiles);

        const localOnChange = localOptionsRef.current?.onChange;
        const globalOnChange = optionsRef.current.onChange;

        if (localOnChange) {
          localOnChange(selectedFiles);
        }
        if (globalOnChange && globalOnChange !== localOnChange) {
          globalOnChange(selectedFiles);
        }
      };

      input.oncancel = () => {
        const localOnCancel = localOptionsRef.current?.onCancel;
        const globalOnCancel = optionsRef.current.onCancel;

        if (localOnCancel) {
          localOnCancel();
        }
        if (globalOnCancel && globalOnCancel !== localOnCancel) {
          globalOnCancel();
        }
      };

      inputRef.current = input;
    }

    return inputRef.current;
  }, [optionsRef]);

  const open = useCallback(
    (localOptions?: Partial<UseFileDialogOptions>) => {
      const input = getOrCreateInput();
      if (!input) {
        return;
      }

      localOptionsRef.current = localOptions;

      const merged: UseFileDialogOptions = {
        ...DEFAULT_OPTIONS,
        ...optionsRef.current,
        ...localOptions,
      };

      if (merged.reset) {
        reset();
      }

      input.multiple = Boolean(merged.multiple);
      input.accept = merged.accept ?? "*";

      if (merged.capture !== undefined) {
        input.setAttribute("capture", merged.capture);
      } else {
        input.removeAttribute("capture");
      }

      if (merged.directory) {
        input.setAttribute("webkitdirectory", "");
      } else {
        input.removeAttribute("webkitdirectory");
      }

      // Choosing the same file again does not change the value, so no change event would fire.
      input.value = "";
      input.click();
    },
    [getOrCreateInput, optionsRef, reset],
  );

  useEffect(() => {
    return () => {
      if (inputRef.current) {
        inputRef.current.onchange = null;
        inputRef.current.oncancel = null;
        inputRef.current = null;
      }
    };
  }, []);

  return {
    files,
    open,
    reset,
  };
}

export default useFileDialog;
