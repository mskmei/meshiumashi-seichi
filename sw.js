// Offline cache for the guide. Version, shell file list and storage namespace are filled in by scripts/build_site.py.
// Design: references/pwa.md (anime-seichi-guide skill). Every image name carries its content hash, so one URL is always the same bytes.
//   sg:<ns>:shell:<ver>  code, data.json, packs.json, thumbnails, covers (+ every image when packs.mode is "all")
//   sg:<ns>:r<id>        one region's screenshots + maps, downloaded by the page on request; "__pack__" = {ver, done}
//   sg:<ns>:rt           images seen online from regions that are not downloaded (FIFO, RT_MAX entries)
// Region caches keep their own version: they only switch to a new file list once every new file is present
// (atomic; see finalize), so a half-finished update never deletes the old files.
const VERSION = "710656b69d";
const NS = "meshiumashi-seichi";
const SHELL_FILES = ["./", "index.html", "app.css", "app.js", "grade.js", "data.json", "packs.json", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "cover/r1.6431e5f6.webp", "cover/r2.8128e156.webp", "cover/r3.93f21b09.webp", "cover/r4.2ab38a6b.webp", "cover/r5.1c3c3847.webp", "cover/r6.15f39b37.webp", "cover/r7.2e59e4c3.webp", "cover/r8.9d8b2f64.webp", "thumb/1.1.e7e3b358.webp", "thumb/1.10.d1400008.webp", "thumb/1.11.3ac10f2d.webp", "thumb/1.12.53d11cfc.webp", "thumb/1.13.eed8e2d6.webp", "thumb/1.14.b807381c.webp", "thumb/1.15.4edbcb52.webp", "thumb/1.16.6c1dc852.webp", "thumb/1.17.046cbde2.webp", "thumb/1.2.452f4f60.webp", "thumb/1.3.39f4a9f2.webp", "thumb/1.4.b19f82d2.webp", "thumb/1.5.d47efe8d.webp", "thumb/1.6.2ba19d29.webp", "thumb/1.7.3f0cdf9c.webp", "thumb/1.8.6f7f72ee.webp", "thumb/1.9.d0dd8890.webp", "thumb/2.1.a736aed8.webp", "thumb/2.10.50759aa8.webp", "thumb/2.2.72f44ff5.webp", "thumb/2.3.3bdf2afa.webp", "thumb/2.4.9331f600.webp", "thumb/2.5.e4b756f7.webp", "thumb/2.6.7589ee5c.webp", "thumb/2.7.983904c7.webp", "thumb/2.8.6490b590.webp", "thumb/2.9.a2b66f7b.webp", "thumb/3.1.d41f34ec.webp", "thumb/3.10.20663e98.webp", "thumb/3.11.cb2fbdf3.webp", "thumb/3.12.61320d63.webp", "thumb/3.13.27b02a3f.webp", "thumb/3.14.58ec6d91.webp", "thumb/3.15.b17bb739.webp", "thumb/3.16.9a064447.webp", "thumb/3.2.77f3ed2a.webp", "thumb/3.3.c6889234.webp", "thumb/3.4.411fb294.webp", "thumb/3.5.0f00fbd1.webp", "thumb/3.6.34a69e76.webp", "thumb/3.7.bc2c21ed.webp", "thumb/3.8.e35ef039.webp", "thumb/3.9.7b712045.webp", "thumb/4.1.78eed4d5.webp", "thumb/4.10.bb95e1a6.webp", "thumb/4.11.9bfd584f.webp", "thumb/4.12.03fc645b.webp", "thumb/4.13.9dbe60ff.webp", "thumb/4.14.ad67e0a9.webp", "thumb/4.15.02373ac7.webp", "thumb/4.16.e89d9954.webp", "thumb/4.17.3b05c467.webp", "thumb/4.18.649c69f2.webp", "thumb/4.2.bdc49fea.webp", "thumb/4.3.74e34bec.webp", "thumb/4.4.caf63735.webp", "thumb/4.5.35ee336c.webp", "thumb/4.6.b5a1aaf8.webp", "thumb/4.7.809f2d01.webp", "thumb/4.8.392944aa.webp", "thumb/4.9.64ba3ea2.webp", "thumb/5.1.ebb49b7d.webp", "thumb/5.10.95a025b3.webp", "thumb/5.11.5b8e5b94.webp", "thumb/5.12.4bf5affa.webp", "thumb/5.13.6131c4f5.webp", "thumb/5.14.14d9dd66.webp", "thumb/5.2.4d212289.webp", "thumb/5.3.4cbb3c98.webp", "thumb/5.4.36ffe065.webp", "thumb/5.5.fe75e6ff.webp", "thumb/5.6.77282a03.webp", "thumb/5.7.03d4cfcb.webp", "thumb/5.8.6201d48a.webp", "thumb/5.9.eb49adcd.webp", "thumb/6.1.c5faa1fc.webp", "thumb/6.10.2bba7ae6.webp", "thumb/6.11.d42ad346.webp", "thumb/6.12.7b3cc67a.webp", "thumb/6.13.3aebea04.webp", "thumb/6.2.7b64d47a.webp", "thumb/6.3.c8127e79.webp", "thumb/6.4.fd3f189d.webp", "thumb/6.5.8782987e.webp", "thumb/6.6.c1d05f24.webp", "thumb/6.7.24f342f3.webp", "thumb/6.8.0d0740c3.webp", "thumb/6.9.103cab22.webp", "thumb/7.1.b1723419.webp", "thumb/7.10.00562747.webp", "thumb/7.11.532dad9b.webp", "thumb/7.12.fc963f58.webp", "thumb/7.13.9cc4b4e3.webp", "thumb/7.2.37bbc412.webp", "thumb/7.3.ab794f7c.webp", "thumb/7.4.346b4582.webp", "thumb/7.5.ffd8cb46.webp", "thumb/7.6.9e2264b6.webp", "thumb/7.7.4a94652c.webp", "thumb/7.8.a993f43c.webp", "thumb/7.9.a2e0ec6e.webp", "thumb/8.1.05efd637.webp", "thumb/8.10.d822098a.webp", "thumb/8.11.dd7bbf8e.webp", "thumb/8.12.34938fe3.webp", "thumb/8.13.5f2e829e.webp", "thumb/8.14.31bbbe86.webp", "thumb/8.2.495807f6.webp", "thumb/8.3.dc5143c0.webp", "thumb/8.4.12f3d892.webp", "thumb/8.5.b48cfb27.webp", "thumb/8.6.ee0b03bc.webp", "thumb/8.7.92a198c7.webp", "thumb/8.8.fecf5a82.webp", "thumb/8.9.09d908bd.webp", "img/1.1-1.fc467ee6.webp", "img/1.1-10.abcfa5ae.webp", "img/1.1-2.82e75422.webp", "img/1.1-3.54b02d92.webp", "img/1.1-4.97a5f1ea.webp", "img/1.1-5.ca19b1ae.webp", "img/1.1-6.7f8705fc.webp", "img/1.1-7.e8e9e39a.webp", "img/1.1-8.6e9baa8a.webp", "img/1.1-9.7e2b5d83.webp", "img/1.10-1.000963e8.webp", "img/1.11-1.b2fdbb7e.webp", "img/1.11-2.89ff7d3c.webp", "img/1.11-3.99b8f27a.webp", "img/1.12-1.ee4f346e.webp", "img/1.12-2.dcbea262.webp", "img/1.13-1.f1441f18.webp", "img/1.13-2.58b3b6c5.webp", "img/1.13-3.54bcdd62.webp", "img/1.13-4.c5740066.webp", "img/1.13-5.224914ef.webp", "img/1.14-1.06862570.webp", "img/1.15-1.d07bff7d.webp", "img/1.15-2.b9ae2682.webp", "img/1.15-3.566a151c.webp", "img/1.16-1.c1522c99.webp", "img/1.16-2.3074f6ab.webp", "img/1.16-3.3931a036.webp", "img/1.16-4.d375424a.webp", "img/1.17-1.d62f88eb.webp", "img/1.17-2.bb0cc833.webp", "img/1.17-3.6689df00.webp", "img/1.17-4.26d9aff0.webp", "img/1.17-5.41dd2b0d.webp", "img/1.17-6.6ae32905.webp", "img/1.2-1.24bb809d.webp", "img/1.2-2.f8a5f4f8.webp", "img/1.2-3.1495827f.webp", "img/1.2-4.844b05ef.webp", "img/1.2-5.7abb39e2.webp", "img/1.2-6.f2c3f4ae.webp", "img/1.2-7.35387756.webp", "img/1.3-1.6e9bdf92.webp", "img/1.3-2.dd0729a0.webp", "img/1.3-3.d46fa74d.webp", "img/1.3-4.08ca7fe2.webp", "img/1.3-5.6772e406.webp", "img/1.3-6.68df3a3f.webp", "img/1.4-1.c9aaeb8e.webp", "img/1.4-2.79256c98.webp", "img/1.4-3.b61626d0.webp", "img/1.4-4.fde3d4ea.webp", "img/1.4-5.b9930741.webp", "img/1.4-6.606c8650.webp", "img/1.4-7.62f912e2.webp", "img/1.4-8.a927e633.webp", "img/1.5-1.ec7774f8.webp", "img/1.5-2.fc28b8fb.webp", "img/1.5-3.c4cde9a3.webp", "img/1.6-1.07bb85d7.webp", "img/1.7-1.4b85c98a.webp", "img/1.7-2.00efa724.webp", "img/1.7-3.14c789ab.webp", "img/1.7-4.9369ac43.webp", "img/1.7-5.ff5f3fc0.webp", "img/1.8-1.6ff4e9fb.webp", "img/1.8-2.3d199e7e.webp", "img/1.9-1.9c4d1832.webp", "img/1.9-2.5feb20bb.webp", "img/1.9-3.6ce07d82.webp", "img/1.9-4.58801dd9.webp", "img/1.9-5.6aa739b0.webp", "img/1.9-6.d13b9e62.webp", "img/1.9-7.85b86b3a.webp", "img/2.1-1.cd78fe44.webp", "img/2.1-2.554ca71a.webp", "img/2.1-3.65346e58.webp", "img/2.1-4.509bafbe.webp", "img/2.1-5.d3d41d79.webp", "img/2.1-6.2c49b2f9.webp", "img/2.1-7.8d54ef2a.webp", "img/2.10-1.416e3f63.webp", "img/2.10-2.8d83ffb3.webp", "img/2.10-3.754459fe.webp", "img/2.10-4.d0b55d08.webp", "img/2.2-1.88388aab.webp", "img/2.3-1.700dc41d.webp", "img/2.4-1.61a886ac.webp", "img/2.5-1.27c2ca05.webp", "img/2.5-2.53d5c288.webp", "img/2.6-1.37093ff5.webp", "img/2.6-2.47111339.webp", "img/2.6-3.1652f6b3.webp", "img/2.6-4.19ad553d.webp", "img/2.7-1.c87e88b0.webp", "img/2.8-1.62aff1d2.webp", "img/2.9-1.ecc11be0.webp", "img/2.9-2.effa5c3d.webp", "img/2.9-3.7c1da7a3.webp", "img/2.9-4.f6b77f6d.webp", "img/2.9-5.dff3fbf1.webp", "img/2.9-6.4a3611dc.webp", "img/2.9-7.4c1543b2.webp", "img/2.9-8.95883c3a.webp", "img/2.9-9.2e48835d.webp", "img/3.1-1.3e31798a.webp", "img/3.1-2.db03ae35.webp", "img/3.1-3.1752695c.webp", "img/3.1-4.24f7b099.webp", "img/3.1-5.00fb4d31.webp", "img/3.10-1.ced0f1c2.webp", "img/3.10-10.b304c626.webp", "img/3.10-11.3f777f99.webp", "img/3.10-12.86e843f6.webp", "img/3.10-13.3295d630.webp", "img/3.10-14.01ec526f.webp", "img/3.10-15.8029064f.webp", "img/3.10-16.3f69c02f.webp", "img/3.10-17.e0deded5.webp", "img/3.10-2.cdeb4478.webp", "img/3.10-3.ace41e78.webp", "img/3.10-4.605c9dd2.webp", "img/3.10-5.4e3d577f.webp", "img/3.10-6.98b25cd1.webp", "img/3.10-7.c2ea6233.webp", "img/3.10-8.39ce66dd.webp", "img/3.10-9.c11f11e9.webp", "img/3.11-1.b9e19a27.webp", "img/3.12-1.4696fba4.webp", "img/3.13-1.7445a8ac.webp", "img/3.13-2.29402cf3.webp", "img/3.14-1.dc44921a.webp", "img/3.14-2.d450a015.webp", "img/3.15-1.6b2c65cc.webp", "img/3.15-2.e140a69a.webp", "img/3.15-3.9b6c9d97.webp", "img/3.15-4.089054db.webp", "img/3.15-5.078fb089.webp", "img/3.15-6.2d39ea3c.webp", "img/3.15-7.e2c0cdb5.webp", "img/3.15-8.b315cbae.webp", "img/3.16-1.2f41ced8.webp", "img/3.16-10.c47e9fa5.webp", "img/3.16-11.ad6a8dae.webp", "img/3.16-2.4f5006f2.webp", "img/3.16-3.7535c459.webp", "img/3.16-4.20c145eb.webp", "img/3.16-5.9095d43d.webp", "img/3.16-6.97f9c38e.webp", "img/3.16-7.50b1c66f.webp", "img/3.16-8.c78a2a31.webp", "img/3.16-9.bc5f8799.webp", "img/3.2-1.62690305.webp", "img/3.3-1.96514373.webp", "img/3.4-1.329ed27a.webp", "img/3.5-1.9b8307f1.webp", "img/3.5-2.847f9d3e.webp", "img/3.6-1.07b5bcf6.webp", "img/3.6-2.5d88590d.webp", "img/3.6-3.f2d13e28.webp", "img/3.6-4.cb3051d8.webp", "img/3.7-1.8c030e15.webp", "img/3.7-2.81c9ceb4.webp", "img/3.7-3.6670a3c7.webp", "img/3.8-1.753163c3.webp", "img/3.8-2.ebc13dc7.webp", "img/3.9-1.2a84a09c.webp", "img/3.9-2.be1b9f32.webp", "img/3.9-3.23efa26a.webp", "img/4.1-1.e937289f.webp", "img/4.1-2.06869272.webp", "img/4.1-3.42c5464b.webp", "img/4.1-4.8e33a2e7.webp", "img/4.1-5.a0b3222b.webp", "img/4.10-1.b429db85.webp", "img/4.10-2.9265cfab.webp", "img/4.11-1.10153ac5.webp", "img/4.11-2.46c855f6.webp", "img/4.11-3.19414237.webp", "img/4.11-4.e05b7c12.webp", "img/4.12-1.b769f9be.webp", "img/4.12-2.3f79c2da.webp", "img/4.12-3.896609a2.webp", "img/4.13-1.b21ce7e3.webp", "img/4.13-2.1e6886a3.webp", "img/4.13-3.44931209.webp", "img/4.13-4.2b6e1f2e.webp", "img/4.13-5.aefe01d4.webp", "img/4.13-6.53b77168.webp", "img/4.14-1.6021c855.webp", "img/4.14-2.c70a774a.webp", "img/4.14-3.8ea435f6.webp", "img/4.14-4.44327aab.webp", "img/4.15-1.7a304970.webp", "img/4.16-1.4e4c9a22.webp", "img/4.17-1.005cae03.webp", "img/4.17-2.530c2c3c.webp", "img/4.17-3.f2c16684.webp", "img/4.17-4.703bb10f.webp", "img/4.18-1.497fbe1a.webp", "img/4.2-1.b2ce57a5.webp", "img/4.3-1.600fc8db.webp", "img/4.3-2.150487f7.webp", "img/4.3-3.0a5e9380.webp", "img/4.3-4.69b3b71c.webp", "img/4.4-1.79a39cca.webp", "img/4.4-2.07b1837f.webp", "img/4.4-3.6c3453b0.webp", "img/4.5-1.acb270b0.webp", "img/4.5-2.8f69b898.webp", "img/4.5-3.5a2a1c4e.webp", "img/4.5-4.85e4dc12.webp", "img/4.5-5.d044c379.webp", "img/4.6-1.d235259b.webp", "img/4.6-2.6d68e873.webp", "img/4.6-3.a7a9354f.webp", "img/4.6-4.508e20c8.webp", "img/4.7-1.33cfcaa6.webp", "img/4.8-1.dc1305e2.webp", "img/4.9-1.00d64af7.webp", "img/5.1-1.ab2f65d6.webp", "img/5.1-2.663cd00e.webp", "img/5.1-3.522d1d68.webp", "img/5.10-1.2060330c.webp", "img/5.11-1.260d2beb.webp", "img/5.12-1.8d56db1d.webp", "img/5.12-2.9d1243c8.webp", "img/5.12-3.c5d53fdc.webp", "img/5.12-4.74d571ee.webp", "img/5.12-5.8db061ab.webp", "img/5.13-1.2e4f36cd.webp", "img/5.14-1.d561fb76.webp", "img/5.2-1.41dd5742.webp", "img/5.3-1.3b8c10e9.webp", "img/5.4-1.d206c433.webp", "img/5.4-2.efe8be7f.webp", "img/5.4-3.2eacf7ed.webp", "img/5.5-1.741faa44.webp", "img/5.6-1.26c7e41b.webp", "img/5.6-2.d1798c01.webp", "img/5.6-3.65a6cc09.webp", "img/5.6-4.88eeb205.webp", "img/5.6-5.c77d330a.webp", "img/5.6-6.7d02dad6.webp", "img/5.7-1.3519a4b7.webp", "img/5.8-1.57aab6d6.webp", "img/5.8-2.de598cc4.webp", "img/5.8-3.170effab.webp", "img/5.8-4.5c1e9b27.webp", "img/5.9-1.1a12b1ef.webp", "img/6.1-1.092f5cc3.webp", "img/6.1-10.cc1d751f.webp", "img/6.1-11.aabc9038.webp", "img/6.1-12.fa0f5b95.webp", "img/6.1-2.ad62bdf1.webp", "img/6.1-3.4dfdc5e3.webp", "img/6.1-4.1adee8d9.webp", "img/6.1-5.0d67de95.webp", "img/6.1-6.ca001f15.webp", "img/6.1-7.ec3ebc09.webp", "img/6.1-8.ec516cc1.webp", "img/6.1-9.90290c03.webp", "img/6.10-1.317c5e76.webp", "img/6.11-1.a1084e0e.webp", "img/6.11-2.e87a3838.webp", "img/6.11-3.6eeb4184.webp", "img/6.11-4.001a8c1b.webp", "img/6.12-1.1d885109.webp", "img/6.12-10.98ed2642.webp", "img/6.12-11.6465b2af.webp", "img/6.12-12.8227e57d.webp", "img/6.12-13.0ce339cc.webp", "img/6.12-14.00fb9d2e.webp", "img/6.12-2.0cad6a22.webp", "img/6.12-3.2fe18717.webp", "img/6.12-4.1a1bbaab.webp", "img/6.12-5.e339ef26.webp", "img/6.12-6.dc77c37d.webp", "img/6.12-7.de3ce966.webp", "img/6.12-8.e3855257.webp", "img/6.12-9.a21c123a.webp", "img/6.13-1.c92f0dda.webp", "img/6.13-2.1fab10fa.webp", "img/6.2-1.bcc3b45a.webp", "img/6.2-2.26c1e7a6.webp", "img/6.2-3.208c072f.webp", "img/6.2-4.e1ba76b9.webp", "img/6.2-5.31fe4c53.webp", "img/6.2-6.c74d2740.webp", "img/6.2-7.e1b35256.webp", "img/6.2-8.5176e01f.webp", "img/6.3-1.f14ab944.webp", "img/6.3-2.ce587648.webp", "img/6.3-3.6ceadbb7.webp", "img/6.4-1.302184cb.webp", "img/6.5-1.0a472380.webp", "img/6.5-2.3dd95636.webp", "img/6.6-1.28b31787.webp", "img/6.7-1.b9c61f4d.webp", "img/6.8-1.8259e95f.webp", "img/6.8-2.b7ba3f3c.webp", "img/6.8-3.0b31cbc3.webp", "img/6.9-1.b2cd2e38.webp", "img/6.9-2.0d0d9ad1.webp", "img/7.1-1.7355edcb.webp", "img/7.1-2.d3996166.webp", "img/7.1-3.e7c0fc45.webp", "img/7.1-4.70603f03.webp", "img/7.10-1.a0e72fac.webp", "img/7.10-2.537cdda1.webp", "img/7.11-1.1c014e6c.webp", "img/7.11-2.abf3383d.webp", "img/7.12-1.f9e9ed35.webp", "img/7.12-10.d29d81f6.webp", "img/7.12-11.2c0318af.webp", "img/7.12-2.57defd74.webp", "img/7.12-3.b4f3826b.webp", "img/7.12-4.96d8e9be.webp", "img/7.12-5.d953f13f.webp", "img/7.12-6.0e3523db.webp", "img/7.12-7.1778d684.webp", "img/7.12-8.9935450e.webp", "img/7.12-9.6b6efc69.webp", "img/7.13-1.b85dbb4b.webp", "img/7.13-2.f16da59e.webp", "img/7.13-3.29d23fd8.webp", "img/7.2-1.db411a69.webp", "img/7.2-10.7f349c06.webp", "img/7.2-2.6bfff5c8.webp", "img/7.2-3.5c9dd4cd.webp", "img/7.2-4.ea752c72.webp", "img/7.2-5.6cf273ea.webp", "img/7.2-6.846b24ce.webp", "img/7.2-7.291fb774.webp", "img/7.2-8.0da98abe.webp", "img/7.2-9.92d3869a.webp", "img/7.3-1.c04be121.webp", "img/7.4-1.8efb5cad.webp", "img/7.5-1.eb4325cc.webp", "img/7.5-2.03eb0930.webp", "img/7.5-3.bd67a371.webp", "img/7.6-1.88fd314b.webp", "img/7.6-2.e669cb17.webp", "img/7.7-1.7132081d.webp", "img/7.8-1.22492964.webp", "img/7.8-2.ba46786c.webp", "img/7.9-1.bd29452c.webp", "img/8.1-1.92e94336.webp", "img/8.10-1.a697c5ef.webp", "img/8.11-1.2cd3d15f.webp", "img/8.12-1.61f43e82.webp", "img/8.13-1.e373e1bf.webp", "img/8.14-1.9b8d7a91.webp", "img/8.14-2.f68cbec7.webp", "img/8.14-3.c9b87e78.webp", "img/8.2-1.c7a06e2a.webp", "img/8.3-1.77c4c6eb.webp", "img/8.3-2.33c34723.webp", "img/8.4-1.513c3d9b.webp", "img/8.5-1.3b5fb346.webp", "img/8.6-1.a3670ab0.webp", "img/8.7-1.af40ffcd.webp", "img/8.7-2.31049c53.webp", "img/8.7-3.662bb0d8.webp", "img/8.8-1.9b6db32b.webp", "img/8.9-1.1d19e6c3.webp", "maps/r1.471be9fe.webp", "maps/r2.c1febc1a.webp", "maps/r3.4de4ce75.webp", "maps/r4.bd0dd4d6.webp", "maps/r5.f9f99e26.webp", "maps/r6.f536c3a7.webp", "maps/r6_detail.14ad3153.webp", "maps/r7.86ecfd9b.webp", "maps/r8.2b041a33.webp"];
const SCOPE = new URL(self.registration.scope);
const PRE = "sg:" + (NS || SCOPE.pathname) + ":";
const SHELL = PRE + "shell:" + VERSION;
const RT = PRE + "rt", RT_MAX = 300;
const META = "__pack__";
const HASHED = /\.[0-9a-f]{8}\.[a-z0-9]+$/;
const abs = (rel) => new URL(rel, SCOPE).href;
const relOf = (href) => href.startsWith(SCOPE.href) ? href.slice(SCOPE.href.length).split(/[?#]/)[0] : null;

const ownCaches = async () => (await caches.keys()).filter((k) => k.startsWith(PRE));
const regionCaches = async () => (await ownCaches()).filter((k) => /^r[^:]+$/.test(k.slice(PRE.length)));
async function readMeta(c) { const r = await c.match(abs(META)); try { return r ? await r.json() : null; } catch (e) { return null; } }
const writeMeta = (c, m) => c.put(abs(META), new Response(JSON.stringify(m), { headers: { "Content-Type": "application/json" } }));

// run fn over items, n at a time; each item gets `tries` attempts; rejects if any item finally fails
async function pool(items, n, fn, tries = 3) {
  const todo = [...items];
  let failed = null;
  const worker = async () => {
    while (todo.length && !failed) {
      const it = todo.shift();
      for (let i = 0; ; i++) {
        try { await fn(it); break; } catch (e) { if (i + 1 >= tries) { failed = e; break; } }
      }
    }
  };
  await Promise.all(Array.from({ length: n }, worker));
  if (failed) throw failed;
}
// fetch and check: HTTP ok and (when known) the exact byte size from packs.json
async function fetchChecked(rel, size) {
  const r = await fetch(abs(rel), { cache: HASHED.test(rel) ? "default" : "no-cache" });
  if (!r.ok) throw new Error(rel + " " + r.status);
  const buf = await r.arrayBuffer();
  if (size != null && buf.byteLength !== size) throw new Error(rel + " size " + buf.byteLength + " != " + size);
  return new Response(buf, { headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream" } });
}
async function shellPacks() {
  const r = await (await caches.open(SHELL)).match(abs("packs.json"));
  try { return r ? await r.json() : null; } catch (e) { return null; }
}
async function missing(c, want) {
  const have = new Set((await c.keys()).map((q) => relOf(q.url)));
  const out = [];
  want.files.forEach((f, i) => { if (!have.has(f)) out.push([f, want.sizes[i]]); });
  return out;
}
// switch a region cache to the new list, but only when every new file is already there; then drop files it no longer needs
async function finalize(name, packs) {
  const id = name.slice(PRE.length + 1), c = await caches.open(name);
  const want = packs && packs.regions && packs.regions[id];
  if (!want) { if (packs) await caches.delete(name); return; } // region gone, or the site fits in the shell now
  const meta = await readMeta(c);
  if (meta && meta.done && meta.ver === want.ver) return;
  if ((await missing(c, want)).length) return; // old version stays complete and in use
  const keep = new Set(want.files);
  for (const q of await c.keys()) { const r = relOf(q.url); if (r !== META && !keep.has(r)) await c.delete(q); }
  await writeMeta(c, { id, ver: want.ver, done: true, bytes: want.bytes, n: want.files.length, t: Date.now() });
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    const others = (await ownCaches()).filter((k) => k !== SHELL);
    await pool(SHELL_FILES, 4, async (a) => {
      if (await c.match(abs(a))) return;
      if (HASHED.test(a)) { // same name = same bytes: copy from an older shell or a region pack
        for (const k of others) { const hit = await (await caches.open(k)).match(abs(a)); if (hit) { await c.put(abs(a), hit); return; } }
      }
      await c.put(abs(a), await fetchChecked(a));
    });
    // small updates of downloaded regions are fetched now (added next to the old files), so that once this version
    // takes over they are complete; big ones wait for the user ("有更新 x MB": they may be on mobile data)
    const packs = await shellPacks();
    if (packs && packs.mode === "region") {
      for (const name of await regionCaches()) {
        const id = name.slice(PRE.length + 1), want = packs.regions[id], rc = await caches.open(name);
        const meta = await readMeta(rc);
        if (!want || !meta || !meta.done || meta.ver === want.ver) continue;
        const miss = await missing(rc, want);
        if (miss.reduce((a, [, s]) => a + s, 0) > packs.auto) continue;
        await pool(miss, 4, async ([f, size]) => rc.put(abs(f), await fetchChecked(f, size)));
      }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await ownCaches()) if (k.startsWith(PRE + "shell:") && k !== SHELL) await caches.delete(k);
    // the pre-namespace single cache "seichi-<ver>" of this same site (other sites on this origin keep theirs)
    for (const k of await caches.keys()) {
      if (/^seichi-[0-9a-f]+$/.test(k) && await (await caches.open(k)).match(abs("data.json"))) await caches.delete(k);
    }
    const packs = await shellPacks();
    for (const name of await regionCaches()) await finalize(name, packs);
    PMAP = null;
    await self.clients.claim();
  })());
});

// file -> region id, from the current packs.json
let PMAP = null;
async function regionOf(rel) {
  if (!PMAP) {
    PMAP = new Map();
    const p = await shellPacks();
    if (p && p.regions) for (const [id, r] of Object.entries(p.regions)) for (const f of r.files) PMAP.set(f, id);
  }
  return PMAP.get(rel);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.searchParams.has("pk")) return; // ?pk: the page's own pack downloader
  e.respondWith(respond(req, url));
});
async function respond(req, url) {
  const shell = await caches.open(SHELL);
  let hit = await shell.match(req, { ignoreSearch: true }) ||
    (req.mode === "navigate" ? await shell.match(abs("./")) || await shell.match(abs("index.html")) : null);
  if (hit) return hit;
  const rel = relOf(url.href), rid = rel && await regionOf(rel);
  const names = await ownCaches();
  const order = [rid != null && PRE + "r" + rid, ...names.filter((n) => n !== SHELL)].filter((n, i, a) => n && a.indexOf(n) === i && names.includes(n));
  for (const n of order) { hit = await (await caches.open(n)).match(req, { ignoreSearch: true }); if (hit) return hit; }
  try {
    const r = await fetch(req);
    if (r.ok && rel && /^(img|maps|thumb|cover)\//.test(rel)) {
      const target = rid != null && names.includes(PRE + "r" + rid) ? PRE + "r" + rid : RT;
      const c = await caches.open(target);
      await c.put(req, r.clone());
      if (target === RT) { const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - RT_MAX))) await c.delete(k); }
    }
    return r;
  } catch (err) {
    return new Response("offline", { status: 503 });
  }
}

self.addEventListener("message", async (e) => {
  if (e.data && e.data.type === "status") {
    const keys = await (await caches.open(SHELL)).keys();
    e.source.postMessage({ type: "status", version: VERSION, total: SHELL_FILES.length, cached: Math.min(keys.length, SHELL_FILES.length) });
  }
});
