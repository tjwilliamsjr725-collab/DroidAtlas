const assert=require('node:assert/strict');
function applyPreviewTheme(html,theme,env){
 if(env.VERCEL_ENV!=='preview'||!theme)return html;
 assert.match(theme,/^[a-z0-9-]+$/,'Invalid preview theme ID');
 assert.ok(html.includes('<option value="'+theme+'"')||html.includes('<option value="'+theme+'" '),'Preview theme must be registered');
 assert.equal(html.split('</head>').length,2,'Expected one document head');
 assert.ok(!/<meta\s+[^>]*\bname=["']droidatlas-preview-theme["'][^>]*>/i.test(html),'Duplicate preview configuration');
 return html.replace('</head>','<meta name="droidatlas-preview-theme" content="'+theme+'">\n</head>');
}
module.exports={applyPreviewTheme};
