export default ({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/kusa-mizu/' : '/',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },
});
