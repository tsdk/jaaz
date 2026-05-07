"""
Jaaz Python 服务端入口（FastAPI + python-socketio）

【启动方式】
- 开发：通常由 Electron 主进程 spawn 本文件（electron/main.js → startPythonApi）
- 也可手动：python server/main.py --port <端口>

【职责】
- 注册 REST 路由（画布、聊天、设置、工作区等，见 routers/）
- 挂载打包后的 React 静态资源（UI_DIST_DIR 或默认 ../react/dist）
- 将 Socket.IO 挂到同一 ASGI 应用，供前端实时通信（services/websocket_*）

【注意】下面一行 websocket_router 的星号导入会注册 Socket 事件，勿删。
"""
import os
import sys
import io
# 终端 UTF-8，避免日志中的 emoji 在部分环境下导致编码错误
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8")
print('Importing websocket_router')
# 副作用导入：注册 websocket 路由/事件；删除会导致实时通道不工作
from routers.websocket_router import *  # noqa: F403
print('Importing routers')
from routers import config_router, image_router, root_router, workspace, canvas, ssl_test, chat_router, settings, tool_confirmation
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI
import argparse
from contextlib import asynccontextmanager
from starlette.types import Scope
from starlette.responses import Response
import socketio # type: ignore
print('Importing websocket_state')
from services.websocket_state import sio
print('Importing websocket_service')
from services.websocket_service import broadcast_init_done
print('Importing config_service')
from services.config_service import config_service
print('Importing tool_service')
from services.tool_service import tool_service

async def initialize():
    """应用启动阶段：初始化配置服务并向已连接客户端广播就绪（若适用）"""
    print('Initializing config_service')
    await config_service.initialize()
    print('Initializing broadcast_init_done')
    await broadcast_init_done()

root_dir = os.path.dirname(__file__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 启动：加载配置、工具与模型（顺序见 initialize / tool_service）
    # TODO: 确认用户过早发聊天请求时是否存在竞态
    await initialize()
    await tool_service.initialize()
    yield
    # 关闭：当前无额外清理逻辑

print('Creating FastAPI app')
app = FastAPI(lifespan=lifespan)

# 业务路由模块位于 server/routers/
print('Including routers')
app.include_router(config_router.router)
app.include_router(settings.router)
app.include_router(root_router.router)
app.include_router(canvas.router)
app.include_router(workspace.router)
app.include_router(image_router.router)
app.include_router(ssl_test.router)
app.include_router(chat_router.router)
app.include_router(tool_confirmation.router)

# 生产模式：Electron 注入 UI_DIST_DIR；开发时常由 Vite 直连，此处仍可作为静态资源根
react_build_dir = os.environ.get('UI_DIST_DIR', os.path.join(
    os.path.dirname(root_dir), "react", "dist"))


# 静态资源禁用强缓存，避免前端更新后浏览器仍用旧 JS
class NoCacheStaticFiles(StaticFiles):
    async def get_response(self, path: str, scope: Scope) -> Response:
        response = await super().get_response(path, scope)
        if response.status_code == 200:
            response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
            response.headers["Pragma"] = "no-cache"
            response.headers["Expires"] = "0"
        return response


static_site = os.path.join(react_build_dir, "assets")
if os.path.exists(static_site):
    app.mount("/assets", NoCacheStaticFiles(directory=static_site), name="assets")


@app.get("/")
async def serve_react_app():
    response = FileResponse(os.path.join(react_build_dir, "index.html"))
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response

print('Creating socketio app')
socket_app = socketio.ASGIApp(sio, other_asgi_app=app, socketio_path='/socket.io')

if __name__ == "__main__":
    # 把本机地址加入 no_proxy，避免访问 Ollama 等本地服务时被错误走系统代理
    _bypass = {"127.0.0.1", "localhost", "::1"}
    current = set(os.environ.get("no_proxy", "").split(",")) | set(
        os.environ.get("NO_PROXY", "").split(","))
    os.environ["no_proxy"] = os.environ["NO_PROXY"] = ",".join(
        sorted(_bypass | current - {""}))

    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=57988,
                        help='Port to run the server on')
    args = parser.parse_args()
    import uvicorn
    print("🌟Starting server, UI_DIST_DIR:", os.environ.get('UI_DIST_DIR'))

    uvicorn.run(socket_app, host="127.0.0.1", port=args.port)
