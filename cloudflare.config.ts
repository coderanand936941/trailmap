export default ({ mode }: { mode?: string }) => {
  const isAdmin = mode === 'admin' || process.env.CF_TARGET === 'admin';
  return {
    accountId: 'a6da98a0c787b2ee61c0ac2fd4e18365',
    worker: {
      name: isAdmin ? 'trailmap-admin' : 'trailmap',
      compatibilityDate: '2026-12-30',
      assets: {
        notFoundHandling: 'single-page-application',
      },
    },
  };
};
