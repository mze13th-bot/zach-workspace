Page({
  data:{src:'',info:'',w:0,h:0},
  choose(){
    wx.chooseMedia({count:1,mediaType:['image'],success:res=>{
      const f=res.tempFiles[0];
      wx.getImageInfo({src:f.tempFilePath,success:info=>{
        this.setData({src:f.tempFilePath,w:info.width,h:info.height,
          info:`尺寸：${info.width} × ${info.height}\n大小：${(f.size/1024).toFixed(1)} KB\n类型：${info.type}`});
      }});
    }});
  },
  clean(){
    const {src,w,h}=this.data; const ctx=wx.createCanvasContext('c',this);
    ctx.setFillStyle('#ffffff');ctx.fillRect(0,0,w,h);ctx.drawImage(src,0,0,w,h);
    ctx.draw(false,()=>wx.canvasToTempFilePath({canvasId:'c',fileType:'jpg',quality:0.92,
      success:r=>wx.saveImageToPhotosAlbum({filePath:r.tempFilePath,
        success:()=>wx.showToast({title:'已保存清理版'}),
        fail:()=>wx.showToast({title:'请允许保存相册',icon:'none'})})},this));
  }
})
