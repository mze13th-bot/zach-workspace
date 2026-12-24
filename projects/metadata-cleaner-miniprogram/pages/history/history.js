Page({
  data:{list:[]},
  onShow:function(){this.setData({list:wx.getStorageSync('history')||[]});},
  clear:function(){wx.removeStorageSync('history');this.setData({list:[]});}
});
