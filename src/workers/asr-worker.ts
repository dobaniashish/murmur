import {
  type AutomaticSpeechRecognitionPipeline as ASRPipelineType,
  type ProgressInfo,
  pipeline,
} from '@huggingface/transformers';

/**
 * Singleton class to manage the ASR pipeline and avoid reloading models unnecessarily.
 */
class AutomaticSpeechRecognitionPipeline {
  private static instance: ASRPipelineType | null = null;
  private static currentModel: string | null = null;
  private static currentWebGpu: boolean | null = null;

  static async getInstance(
    model: string,
    webGpuEnabled: boolean,
    progressCallback?: (progress: ProgressInfo) => void
  ): Promise<ASRPipelineType> {
    if (
      this.instance &&
      this.currentModel === model &&
      this.currentWebGpu === webGpuEnabled
    ) {
      return this.instance;
    }

    this.instance = (await pipeline('automatic-speech-recognition', model, {
      dtype: webGpuEnabled ? 'fp32' : 'q4',
      device: webGpuEnabled ? 'webgpu' : 'wasm',
      progress_callback: progressCallback,
    })) as unknown as ASRPipelineType;

    this.currentModel = model;
    this.currentWebGpu = webGpuEnabled;

    return this.instance;
  }

  static getLoadedInstance(): ASRPipelineType {
    if (!this.instance) {
      throw new Error('Model not loaded. Call getInstance first.');
    }
    return this.instance;
  }
}

type LoadMessage = {
  type: 'load';
  data: {
    model: string;
    webGpuEnabled: boolean;
  };
};

type CompileShadersMessage = {
  type: 'compile-shaders';
  data: undefined;
};

type TranscribeMessage = {
  type: 'transcribe';
  data: {
    audio: Float32Array;
    language?: string;
  };
};

type WorkerMessage = LoadMessage | CompileShadersMessage | TranscribeMessage;

self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  const { type, data } = event.data;

  switch (type) {
    case 'load': {
      try {
        self.postMessage({ type: 'loading', status: 'start' });

        await AutomaticSpeechRecognitionPipeline.getInstance(
          data.model,
          data.webGpuEnabled,
          (progress: ProgressInfo) => {
            self.postMessage({ type: 'loading', status: 'progress', progress });
          }
        );

        self.postMessage({ type: 'loading', status: 'complete' });
      } catch (error) {
        self.postMessage({
          type: 'error',
          error:
            error instanceof Error ? error.message : 'Failed to load model',
        });
      }
      break;
    }

    case 'compile-shaders': {
      try {
        self.postMessage({ type: 'compiling', status: 'start' });

        const transcriber =
          AutomaticSpeechRecognitionPipeline.getLoadedInstance();

        // Run a short warmup inference to compile WebGPU shaders
        // Using a small silent audio sample (1 second at 16kHz)
        const warmupAudio = new Float32Array(16000);
        await transcriber(warmupAudio, {
          language: 'english',
        });

        self.postMessage({ type: 'compiling', status: 'complete' });
      } catch (error) {
        self.postMessage({
          type: 'error',
          error:
            error instanceof Error
              ? error.message
              : 'Failed to compile shaders',
        });
      }
      break;
    }

    case 'transcribe': {
      try {
        const transcriber =
          AutomaticSpeechRecognitionPipeline.getLoadedInstance();

        const result = await transcriber(data.audio, {
          language: data.language ?? 'english',
          task: 'transcribe',
        });

        self.postMessage({ type: 'transcription', result });
      } catch (error) {
        self.postMessage({
          type: 'error',
          error:
            error instanceof Error
              ? error.message
              : 'Failed to transcribe audio',
        });
      }
      break;
    }
  }
};
