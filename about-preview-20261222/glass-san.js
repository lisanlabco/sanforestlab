/* About glass lettering, generated directly from the supplied san.svg alpha.
   The existing background is only sampled; its renderer and interaction are unchanged. */
(function(){
  'use strict';
  var art=document.getElementById('san-art'),canvas=document.getElementById('san-glass-canvas'),image=document.getElementById('san-source');
  if(!art||!canvas||!image)return;
  var motion=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
  var gl=null,ready=false,failed=false,lastSource=null,lastStill=false,rendered=false,uniforms={},shapeTex,bgTex,program;
  var mx=0,my=0,tx=0,ty=0,shapeW=1214,shapeH=382;
  function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
  // Exact two-pass Euclidean distance transform of the SVG's raster alpha.
  // The distance field changes only the lighting and refraction, not the silhouette.
  function distanceField(alpha,w,h){
    var n=Math.max(w,h),f=new Float32Array(n),d=new Float32Array(n),v=new Int32Array(n),z=new Float64Array(n+1);
    var field=new Float32Array(w*h),out=new Float32Array(w*h);
    function edt(len){
      var k=0;v[0]=0;z[0]=-Infinity;z[1]=Infinity;
      for(var q=1;q<len;q++){
        var s;
        do{var p=v[k];s=((f[q]+q*q)-(f[p]+p*p))/(2*(q-p));if(s<=z[k])k--;else break}while(k>=0);
        if(k<0){k=0;v[0]=q;z[0]=-Infinity;z[1]=Infinity}
        else{k++;v[k]=q;z[k]=s;z[k+1]=Infinity}
      }
      k=0;for(var q=0;q<len;q++){while(z[k+1]<q)k++;var p=v[k];d[q]=(q-p)*(q-p)+f[p]}
    }
    for(var y=0;y<h;y++){for(var x=0;x<w;x++)f[x]=alpha[(y*w+x)*4+3]<128?0:1e8;edt(w);field.set(d.subarray(0,w),y*w)}
    for(var x=0;x<w;x++){for(var y=0;y<h;y++)f[y]=field[y*w+x];edt(h);for(var y=0;y<h;y++)out[y*w+x]=d[y]}
    var pixels=new Uint8Array(w*h*4);
    for(var i=0;i<w*h;i++){pixels[i*4]=alpha[i*4+3];pixels[i*4+1]=Math.round(clamp((Math.sqrt(out[i])-.5)/48,0,1)*255);pixels[i*4+3]=255}
    return pixels;
  }
  var vertex='attribute vec2 a; varying vec2 v; void main(){v=vec2((a.x+1.0)*0.5,(1.0-a.y)*0.5);gl_Position=vec4(a,0.,1.);}';
  var fragment=[
    'precision mediump float; varying vec2 v;',
    'uniform sampler2D uShape,uBg; uniform vec2 uStep,uPointer; uniform vec4 uRect;',
    'float dist(vec2 p){return texture2D(uShape,p).g;}',
    'vec3 background(vec2 p){return texture2D(uBg,clamp(p,vec2(0.001),vec2(.999))).rgb;}',
    'void main(){',
    ' vec4 mask=texture2D(uShape,v); if(mask.r<.002){gl_FragColor=vec4(0.);return;}',
    ' float d=mask.g;',
    ' vec2 delta=uStep*3.;',
    ' vec2 gradient=vec2(dist(v+vec2(delta.x,0.))-dist(v-vec2(delta.x,0.)),dist(v+vec2(0.,delta.y))-dist(v-vec2(0.,delta.y)));',
    ' vec2 outward=-gradient/max(length(gradient),.018);',
    ' float bevel=1.-smoothstep(.02,1.,d);',
    ' float edge=pow(bevel,.70);',
    ' vec2 local=v-outward*(.034*edge)*vec2(1.,3.18);',
    ' vec2 bgp=uRect.xy+local*uRect.zw;',
    ' vec2 blur=uRect.zw*vec2(.004,.0127);',
    ' vec3 c=background(bgp)*.40+(background(bgp+vec2(blur.x,0.))+background(bgp-vec2(blur.x,0.))+background(bgp+vec2(0.,blur.y))+background(bgp-vec2(0.,blur.y)))*.15;',
    ' c=mix(c,vec3(.97,.99,.99),.22);',
    ' float shade=max(dot(outward,normalize(vec2(.63,.78))),0.);',
    ' c=mix(c,vec3(.55,.65,.66),edge*(.27+.18*shade));',
    ' vec2 light=normalize(vec2(-.73,-.68)+uPointer*.12);',
    ' float lit=max(dot(outward,light),0.);',
    ' float broad=pow(lit,2.8)*exp(-pow((d-.32)/.32,2.));',
    ' float glint=pow(lit,26.)*exp(-pow((d-.17)/.12,2.));',
    ' c=mix(c,vec3(1.),clamp(broad*.29+glint*.83,0.,.97));',
    ' c=mix(c,vec3(.70,.78,.78),.10*(1.-smoothstep(.0,.07,d)));',
    ' gl_FragColor=vec4(c,mask.r);',
    '}'
  ].join('\n');
  function shader(type,code){var s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
  function texture(unit){var tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex}
  function fallback(){failed=true;ready=false;art.classList.remove('is-rendered')}
  function init(){
    if(ready||failed||!image.naturalWidth)return;
    try{
      var raster=document.createElement('canvas');raster.width=shapeW;raster.height=shapeH;
      var ctx=raster.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,shapeW,shapeH);
      var field=distanceField(ctx.getImageData(0,0,shapeW,shapeH).data,shapeW,shapeH);
      gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});
      if(!gl){fallback();return}
      program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);var buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      var a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      ['uShape','uBg','uRect','uStep','uPointer'].forEach(function(k){uniforms[k]=gl.getUniformLocation(program,k)});
      shapeTex=texture(0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,shapeW,shapeH,0,gl.RGBA,gl.UNSIGNED_BYTE,field);
      bgTex=texture(1);gl.uniform1i(uniforms.uShape,0);gl.uniform1i(uniforms.uBg,1);gl.uniform2f(uniforms.uStep,1/shapeW,1/shapeH);
      ready=true;if(lastSource)render(lastSource,lastStill);
    }catch(e){console.warn('About glass fallback:',e);fallback()}
  }
  function render(source,still){
    lastSource=source;lastStill=still;
    if(!ready||failed||!source||!source.width||!source.height)return;
    if(motion.matches&&rendered&& !still)return;
    try{
      var r=canvas.getBoundingClientRect(),bg=source.getBoundingClientRect();
      if(!r.width||!r.height||!bg.width||!bg.height)return;
      var scale=Math.min(devicePixelRatio||1,1.65),w=Math.round(r.width*scale),h=Math.round(r.height*scale);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
      if(motion.matches||still){mx=my=0}else{mx+=(tx-mx)*.085;my+=(ty-my)*.085}
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,bgTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
      gl.uniform4f(uniforms.uRect,(r.left-bg.left)/bg.width,(r.top-bg.top)/bg.height,r.width/bg.width,r.height/bg.height);
      gl.uniform2f(uniforms.uPointer,mx,my);gl.drawArrays(gl.TRIANGLES,0,3);
      rendered=true;art.classList.add('is-rendered');
    }catch(e){console.warn('About glass fallback:',e);fallback()}
  }
  window.renderAboutGlass=render;
  window.addEventListener('pointermove',function(e){if(!fine.matches||motion.matches)return;tx=clamp(e.clientX/innerWidth*2-1,-1,1);ty=clamp(e.clientY/innerHeight*2-1,-1,1)},{passive:true});
  document.addEventListener('pointerleave',function(){tx=ty=0},{passive:true});
  canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();fallback()});
  window.addEventListener('resize',function(){rendered=false;if(lastSource)render(lastSource,lastStill)},{passive:true});
  function motionChange(){tx=ty=mx=my=0;rendered=false;if(lastSource)render(lastSource,lastStill)}
  if(motion.addEventListener)motion.addEventListener('change',motionChange);else if(motion.addListener)motion.addListener(motionChange);
  if(image.complete)init();else image.addEventListener('load',init,{once:true});
})();
