// 加载 URL 参数
const currentScriptSrc = document.currentScript.src;
const live2d_path = currentScriptSrc.substring(0, currentScriptSrc.lastIndexOf('/') + 1);
const params = new URL(currentScriptSrc).searchParams;
const live2dConfig = {
  width_limit: params.get('width_limit') || 768,
  position: ['left', 'right'].includes(params.get('position')) ? params.get('position') : 'left',
  preload: ['ALL', 'IDLE', 'NONE'].includes(params.get('preload')) ? params.get('preload') : 'IDLE',
};

// 封装异步加载资源的方法
function loadExternalResource(url, type) {
  return new Promise((resolve, reject) => {
    let tag;
    if (type === 'css') {
      tag = document.createElement('link');
      tag.rel = 'stylesheet';
      tag.href = url;
    } else if (type === 'js') {
      tag = document.createElement('script');
      tag.src = url;
    }
    if (tag) {
      tag.onload = () => resolve(url);
      tag.onerror = () => reject(url);
      document.head.appendChild(tag);
    }
  });
}

// 加载 waifu.css live2d.min.js index.js
if (screen.width >= live2dConfig.width_limit) {
  Promise.all([
    loadExternalResource(live2d_path + 'waifu.css', 'css'),
    loadExternalResource(live2d_path + 'live2d.min.js', 'js'),
    // loadExternalResource(live2d_path + 'live2dcubismcore.min.js', 'js'),
  ]).then(() => {
    Promise.all([
      loadExternalResource(live2d_path + 'index.js', 'js'),
    ]).then(() => {
      // 跨域引入时无法读取 cssRules，改用 class 切换，规则见 waifu.css
      if (live2dConfig.position === 'right') {
        document.documentElement.classList.add('waifu-right');
      }
      // 配置选项的具体用法见 README.md
      initWidget({
        cdnPath: live2d_path,
        preload: live2dConfig.preload,
        tools: [
          // 'hitokoto',
          'switch-model',
          // 'switch-texture',
          // 'photo',
          'info',
          'quit',
        ],
      });
    });
  });
}

console.log(`
               .::.    .:::::.   :-------.
           .:=-:..-=.:-:    .=:  .::::-:        .      :-.:-:
         :=-:      ==:      .=-.--. .-      .::-==    -:.=:
       :==.       -==       -==-.   .:::. .-. ..-=:.--.--.-:
     .==:       .===-      -==:.- .-:   .--::.  -: -:.-..-    -:
    :=-         ====   :=:   :=:.-=-::=--:     -: - .: :. :.:-
   -=:          .::   :=  .-==:-=:.   =:-:  .--..: :  : :: ..
 .==:                 ==-::--:-=.   .-:  :--:. .     . :  .
.==:                   .:-=: .=-  .:-.        .    ...
-=:                 .:: :-   :====-.                 .
                  ::. .=:      .
                ::   -:
              ::   :-.
             -. .--.
            .===-.
`);
