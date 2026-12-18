import {build} from 'esbuild';
await build({entryPoints:['mobile-app.js'],outfile:'app.bundle.js',bundle:true,minify:true,loader:{'.js':'jsx'},target:['safari15','chrome100'],define:{'process.env.NODE_ENV':'"production"'},legalComments:'eof'});
