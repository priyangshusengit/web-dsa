import type { LanguageId } from '../../data/types';

export type CompilerLanguageId = LanguageId;

export type RunStatus =
  | 'Idle'
  | 'Running...'
  | 'Success'
  | 'Compile Error'
  | 'Runtime Error'
  | 'Time Limit Exceeded';

export type FinishedRunStatus = Exclude<RunStatus, 'Idle' | 'Running...'>;

export interface RunResult {
  status: FinishedRunStatus;
  stdout: string;
  stderr: string;
  compile_output: string;
  exit_code: number | null;
  time: number | null;
  memory: number | null;
  provider?: string;
}

export interface CompilerLanguage {
  id: CompilerLanguageId;
  name: string;
  extension: string;
  starter: string;
}

export interface ErrorLocation {
  line: number;
  column: number | null;
  message: string;
}

export interface AiErrorSuggestion {
  line: number;
  column: number | null;
  error_type: string;
  what_went_wrong: string;
  why_it_happened: string;
  fix_suggestion: string;
  corrected_line: string;
  correct_syntax_example: string;
}

export interface AiReview {
  status_summary: string;
  errors: AiErrorSuggestion[];
  fixed_code: string;
  tips: string[];
}

export interface AiDebugRequest {
  language: CompilerLanguageId;
  source: string;
  stdin: string;
  error: string;
  stdout: string;
  expectedOutput?: string;
  runStatus: FinishedRunStatus | 'Success';
  mode?: 'debug' | 'improve' | 'logic';
}

export interface RunHistoryEntry {
  id: string;
  at: number;
  language: CompilerLanguageId;
  languageName: string;
  status: FinishedRunStatus;
  time: number | null;
  memory: number | null;
  source: string;
  stdin: string;
  stdout: string;
}

export type ConsoleTab = 'output' | 'errors' | 'ai';
