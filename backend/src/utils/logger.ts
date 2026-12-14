export const logger = {
  info(message: string) {
    console.log(`[info] ${message}`);
  },
  error(error: unknown) {
    if (error instanceof Error) {
      console.error(`[error] ${error.message}`);
      if (process.env.NODE_ENV !== 'production' && error.stack) {
        console.error(error.stack);
      }
      return;
    }
    console.error('[error]', error);
  },
};
