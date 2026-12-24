const fs = wx.getFileSystemManager();
function scan(buf){
  const u=new Uint8Array(buf.slice(0,Math.min(buf.byteLength,3000000)));
  let text='';for(let i=0;i<u.length;i+=8192)text+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
  const normal=[['EXIF','Exif\0\0'],['XMP','http://ns.adobe.com/xap/1.0/'],['IPTC','IPTC'],['C2PA','c2pa']]
    .filter(([,m])=>text.includes(m)).map(([n])=>n);
  const ai=['trainedAlgorithmicMedia','compositeWithTrainedAlgorithmicMedia','Stable Diffusion','ComfyUI','Midjourney','DALL-E','Firefly']
    .filter(m=>text.toLowerCase().includes(m.toLowerCase()));
  return {normal,ai};
}
Page({
  data:{items:[],cw:300,ch:300},
  choose(){
    wx.chooseMedia({count:9,mediaType:['image'],success:async res=>{
      const items=[];
      for(const f of res.tempFiles){
        const info=await new Promise(r=>wx.getImageInfo({src:f.tempFilePath,success:r,fail:()=>r({width:0,height:0,type:'未知'})}));
        let s={normal:[],ai:[]};
        try{s=scan(fs.readFileSync(f.tempFilePath))}catch(e){}
        items.push({src:f.tempFilePath,w:info.width,h:info.height,
          info:`${info.width}×${info.height} · ${(f.size/1024).toFixed(0)}KB · ${info.type}\n普通元数据：${s.normal.join('、')||'未发现'}\n强AI线索：${s.ai.join('、')||'未发现'}`});
      }
      this.setData({items});
    }});
  },
  async clean(){
    wx.showLoading({title:'清理中'});
    let ok=0;
    for(const it of this.data.items){
      const scale=Math.min(1,2048/Math.max(it.w,it.h));
      const w=Math.round(it.w*scale),h=Math.round(it.h*scale);
      await new Promise(r=>this.setData({cw:w,ch:h},r));
      const ctx=wx.createCanvasContext('c',this);
      ctx.setFillStyle('#ffffff');ctx.fillRect(0,0,w,h);ctx.drawImage(it.src,0,0,w,h);
      const saved=await new Promise(resolve=>ctx.draw(false,()=>{
        wx.canvasToTempFilePath({canvasId:'c',fileType:'jpg',quality:0.92,
          success:r=>wx.saveImageToPhotosAlbum({filePath:r.tempFilePath,success:()=>resolve(true),fail:()=>resolve(false)}),
          fail:()=>resolve(false)},this);
      }));
      if(saved)ok++;
    }
    wx.hideLoading();
    wx.showToast({title:`已保存 ${ok} 张`,icon:ok?'success':'none'});
  }
});
