var fs = wx.getFileSystemManager();
function scan(buf){
  var len=Math.min(buf.byteLength,3000000);
  var u=new Uint8Array(buf.slice(0,len));
  var text='';
  for(var i=0;i<u.length;i++){text+=String.fromCharCode(u[i]);}
  var normalDefs=[['EXIF','Exif\0\0'],['XMP','http://ns.adobe.com/xap/1.0/'],['IPTC','IPTC'],['C2PA','c2pa']];
  var normal=[];
  normalDefs.forEach(function(d){if(text.indexOf(d[1])>-1)normal.push(d[0]);});
  var aiDefs=['trainedAlgorithmicMedia','compositeWithTrainedAlgorithmicMedia','Stable Diffusion','ComfyUI','Midjourney','DALL-E','Firefly'];
  var lower=text.toLowerCase();var ai=[];
  aiDefs.forEach(function(m){if(lower.indexOf(m.toLowerCase())>-1)ai.push(m);});
  return {normal:normal,ai:ai};
}
Page({
  data:{items:[],cw:300,ch:300},
  choose:function(){
    var that=this;
    wx.chooseMedia({count:9,mediaType:['image'],success:function(res){
      var files=res.tempFiles;var items=[];var idx=0;
      function next(){
        if(idx>=files.length){that.setData({items:items});return;}
        var f=files[idx++];
        wx.getImageInfo({src:f.tempFilePath,
          success:function(info){
            var s={normal:[],ai:[]};
            try{s=scan(fs.readFileSync(f.tempFilePath));}catch(e){}
            items.push({src:f.tempFilePath,w:info.width,h:info.height,
              info:info.width+'x'+info.height+' · '+Math.round(f.size/1024)+'KB · '+info.type+
              '\n普通元数据：'+(s.normal.join('、')||'未发现')+
              '\n强AI线索：'+(s.ai.join('、')||'未发现')});
            next();
          },
          fail:function(){next();}
        });
      }
      next();
    }});
  },
  clean:function(){
    var that=this;var items=this.data.items;var idx=0;var ok=0;
    wx.showLoading({title:'清理中'});
    function next(){
      if(idx>=items.length){
        wx.hideLoading();
        wx.showToast({title:'已保存 '+ok+' 张',icon:ok?'success':'none'});
        return;
      }
      var it=items[idx++];
      var scale=Math.min(1,2048/Math.max(it.w,it.h));
      var w=Math.max(1,Math.round(it.w*scale));
      var h=Math.max(1,Math.round(it.h*scale));
      that.setData({cw:w,ch:h},function(){
        var ctx=wx.createCanvasContext('c',that);
        ctx.setFillStyle('#ffffff');ctx.fillRect(0,0,w,h);
        ctx.drawImage(it.src,0,0,w,h);
        ctx.draw(false,function(){
          wx.canvasToTempFilePath({canvasId:'c',fileType:'jpg',quality:0.92,
            success:function(r){
              wx.saveImageToPhotosAlbum({filePath:r.tempFilePath,
                success:function(){ok++;next();},
                fail:function(){next();}});
            },
            fail:function(){next();}
          },that);
        });
      });
    }
    next();
  }
});
