import type { ProgressInfo } from '@huggingface/transformers';

export type InitStep =
  | 'idle'
  | 'requesting-mic'
  | 'loading-model'
  | 'compiling-shaders'
  | 'ready'
  | 'error';

export type FileProgress = {
  file: string;
  loaded: number;
  total: number;
  progress: number;
};

export type WorkerLoadingMessage = {
  type: 'loading';
  status: 'start' | 'progress' | 'complete';
  progress: ProgressInfo;
};

export type WorkerCompilingMessage = {
  type: 'compiling';
  status: 'start' | 'complete';
};

export type WorkerErrorMessage = {
  type: 'error';
  error: string;
};

export type WorkerTranscriptionMessage = {
  type: 'transcription';
  result: {
    text: string;
  };
};

export type WorkerMessage =
  | WorkerLoadingMessage
  | WorkerCompilingMessage
  | WorkerErrorMessage
  | WorkerTranscriptionMessage;
