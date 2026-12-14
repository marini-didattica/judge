<script lang="ts">
  import { onMount } from 'svelte';

  interface Props {
    value?: string;
    onRun?: () => void;
    readOnly?: boolean;
    class?: string;
    fontSize?: number;
  }

  let { value = $bindable(''), onRun, readOnly = false, class: className = '', fontSize = 14 }: Props = $props();

  let container: HTMLDivElement | undefined = $state();
  let editor = $state<import('monaco-editor/editor/editor.api').editor.IStandaloneCodeEditor | undefined>();
  let monaco = $state<typeof import('monaco-editor/editor/editor.api') | undefined>();
  let observer: MutationObserver | undefined;
  let mounted = $state(false);
  let loadError = $state('');

  function currentTheme(): 'vs' | 'vs-dark' {
    return document.documentElement.classList.contains('dark') ? 'vs-dark' : 'vs';
  }

  onMount(() => {
    let cancelled = false;

    void (async () => {
      try {
        const [monacoModule, workerModule] = await Promise.all([
          import('monaco-editor/editor/editor.api'),
          import('monaco-editor/editor/editor.worker?worker'),
          import('monaco-editor/languages/definitions/python/register'),
        ]);

        if (cancelled || !container) return;
        monaco = monacoModule as typeof import('monaco-editor/editor/editor.api');

        const EditorWorker = workerModule.default;
        self.MonacoEnvironment = {
          getWorker() {
            return new EditorWorker();
          },
        };

        editor = monaco.editor.create(container, {
          value,
          language: 'python',
          theme: currentTheme(),
          automaticLayout: true,
          fontFamily: "'Fira Code', ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace",
          fontLigatures: true,
          fontSize,
          lineHeight: Math.round(fontSize * (22 / 14)),
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          padding: { top: 14, bottom: 14 },
          tabSize: 4,
          insertSpaces: true,
          wordWrap: 'on',
          renderLineHighlight: 'line',
          overviewRulerBorder: false,
          scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
        });

        editor.onDidChangeModelContent(() => {
          const next = editor?.getValue() ?? '';
          if (next !== value) value = next;
        });

        editor.addCommand(
          monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
          () => onRun?.(),
        );

        observer = new MutationObserver(() => {
          monaco?.editor.setTheme(currentTheme());
        });
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class'],
        });

        mounted = true;
      } catch (error) {
        loadError = error instanceof Error ? error.message : String(error);
      }
    })();

    return () => {
      cancelled = true;
      observer?.disconnect();
      editor?.dispose();
      editor = undefined;
      mounted = false;
    };
  });

  // External updates (for example "reset to stub") replace the editor content.
  $effect(() => {
    if (!editor || !mounted) return;
    if (value !== editor.getValue()) {
      editor.setValue(value);
    }
  });

  $effect(() => {
    if (!editor || !mounted) return;
    editor.updateOptions({
      readOnly,
      fontSize,
      lineHeight: Math.round(fontSize * (22 / 14)),
    });
  });
</script>

<div class={`relative ${className}`}>
  <div bind:this={container} class="h-full w-full"></div>
  {#if !mounted && !loadError}
    <div
      class="absolute inset-0 flex items-center justify-center rounded-lg bg-bg-secondary text-sm text-text-secondary"
    >
      Caricamento dell'editor…
    </div>
  {/if}
  {#if loadError}
    <div
      class="absolute inset-0 flex items-center justify-center rounded-lg bg-error/10 p-6 text-center text-sm text-error"
    >
      Impossibile caricare l'editor: {loadError}
    </div>
  {/if}
</div>
