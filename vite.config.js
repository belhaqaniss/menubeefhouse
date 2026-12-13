import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  plugins: [{
    name: 'reservation-relooking',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (['/relooking', '/relooking/'].includes(req.url?.split('?')[0])) req.url = req.url.replace(/^\/relooking\/?/, '/reservation/relooking.html');
        next();
      });
    },
  }],
  base: mode === 'hostinger' ? '/menu/' : '/',
  define: { __SINGLE_PAGE__: JSON.stringify(['hostinger', 'subdomain'].includes(mode)) },
  build: { rollupOptions: { input: { menu: 'index.html', reservation: 'reservation/index.html', relooking: 'reservation/relooking.html', confidentialite: 'reservation/confidentialite.html' } }, outDir: mode === 'hostinger' ? 'dist-hostinger/menu' : mode === 'subdomain' ? 'dist-subdomain' : 'dist' },
}));
