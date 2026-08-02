import * as monaco from 'monaco-editor';

export interface ISqlCompletionItem {
  label: string;
  insertText: string;
  kind: monaco.languages.CompletionItemKind;
  detail?: string;
}
