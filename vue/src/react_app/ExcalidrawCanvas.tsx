import { saveCanvas } from '@/api/canvas'
import { eventBus } from '@/lib/event'
import type * as ISocket from '@/types/socket'
import type { CanvasData } from '@/types/types'
import { Excalidraw, convertToExcalidrawElements } from '@excalidraw/excalidraw'
import type {
  ExcalidrawEmbeddableElement,
  ExcalidrawImageElement,
  NonDeleted,
  OrderedExcalidrawElement,
  Theme,
} from '@excalidraw/excalidraw/element/types'
import '@excalidraw/excalidraw/index.css'
import type {
  AppState,
  BinaryFileData,
  BinaryFiles,
  ExcalidrawImperativeAPI,
  ExcalidrawInitialDataState,
} from '@excalidraw/excalidraw/types'
import { debounce } from 'lodash-es'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import '@/assets/style/canvas.css'

/** 与 ThemeButton 写入的 documentElement class 同步；不依赖 veaury 是否转发 themeMode */
function subscribeHtmlDarkClass(onStoreChange: () => void) {
  const root = document.documentElement
  const observer = new MutationObserver(onStoreChange)
  observer.observe(root, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

function getAppChromeThemeSnapshot(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export type ExcalidrawCanvasProps = {
  canvasId: string
  initialSnapshot: CanvasData | null
  langCode: string
  themeMode: 'light' | 'dark'
  /** 供 Vue 壳挂载浮动工具栏 / 缩放控件（与 React 版 CanvasMenu 一致） */
  onReady?: (api: ExcalidrawImperativeAPI | null) => void
}

function EmbeddableVideo({
  src,
  width,
  height,
}: {
  src: string
  width: number
  height: number
}) {
  return (
    <div
      style={{ width, height, overflow: 'hidden' }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <video
        src={src}
        muted
        playsInline
        controls
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </div>
  )
}

export default function ExcalidrawCanvas({
  canvasId,
  initialSnapshot,
  langCode,
  themeMode,
  onReady,
}: ExcalidrawCanvasProps) {
  // const theme = useSyncExternalStore(
  //   subscribeHtmlDarkClass,
  //   getAppChromeThemeSnapshot,
  //   getAppChromeThemeSnapshot
  // )
  const theme = themeMode

  const [excalidrawAPI, setExcalidrawAPI] = useState<ExcalidrawImperativeAPI | null>(null)
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady

  useEffect(() => {
    return () => {
      onReadyRef.current?.(null)
    }
  }, [])

  const lastImagePosition = useRef(
    localStorage.getItem('excalidraw-last-image-position')
      ? JSON.parse(localStorage.getItem('excalidraw-last-image-position')!)
      : null
  )

  const debouncedSave = useMemo(
    () =>
      debounce(
        (
          elements: Readonly<OrderedExcalidrawElement[]>,
          appState: AppState,
          files: BinaryFiles
        ) => {
          if (elements.length === 0 || !appState) {
            return
          }

          const data = {
            elements,
            appState: {
              ...appState,
              collaborators: undefined!,
            },
            files,
          } as unknown as CanvasData

          let thumbnail = ''
          const latestImage = elements
            .filter((element) => element.type === 'image')
            .sort((a, b) => b.updated - a.updated)[0]
          if (latestImage) {
            const file = files[latestImage.fileId!]
            if (file) {
              thumbnail = file.dataURL
            }
          }

          void saveCanvas(canvasId, { data, thumbnail })
        },
        1000
      ),
    [canvasId]
  )

  useEffect(() => () => debouncedSave.cancel(), [debouncedSave])

  const handleSelectionChange = (
    elements: Readonly<OrderedExcalidrawElement[]>,
    appState: AppState
  ) => {
    if (!appState) return

    const selectedElements = elements.filter(
      (element) => appState.selectedElementIds[element.id]
    )
    const hasEmbeddableSelected = selectedElements.some(
      (element) => element.type === 'embeddable'
    )

    const excalidrawContainer = document.querySelector('.excalidraw')
    if (excalidrawContainer) {
      if (hasEmbeddableSelected) {
        excalidrawContainer.classList.add('hide-left-panel')
      } else {
        excalidrawContainer.classList.remove('hide-left-panel')
      }
    }
  }

  const handleChange = (
    elements: Readonly<OrderedExcalidrawElement[]>,
    appState: AppState,
    files: BinaryFiles
  ) => {
    handleSelectionChange(elements, appState)
    debouncedSave(elements, appState, files)
  }

  /** 与 react/CanvasExcali 一致：暗色应用主题仍传 theme=light + updateScene 深色背景 */
  const customTheme: Theme = theme === 'dark' ? 'light' : theme

  const excalidrawClassName = `excalidraw-custom ${theme === 'dark' ? 'excalidraw-dark-fix-wm76394yjopk' : 'excalidraw-wm76394yjopk'}`

  useEffect(() => {
    if (!excalidrawAPI) return
    if (theme === 'dark') {
      excalidrawAPI.updateScene({
        appState: {
          viewBackgroundColor: '#121212',
          gridColor: 'rgba(255, 255, 255, 0.1)',
        } as Partial<AppState> as AppState,
      })
      return
    }
    excalidrawAPI.updateScene({
      appState: {
        viewBackgroundColor: '#ffffff',
        gridColor: 'rgba(0, 0, 0, 0.1)',
      } as Partial<AppState> as AppState,
    })
  }, [excalidrawAPI, theme])

  const addImageToExcalidraw = useCallback(
    async (imageElement: ExcalidrawImageElement, file: BinaryFileData) => {
      if (!excalidrawAPI) return

      const currentElements = excalidrawAPI.getSceneElements()

      excalidrawAPI.addFiles([file])

      const unlockedImageElement = {
        ...imageElement,
        locked: false,
        groupIds: [],
        isDeleted: false,
      }

      excalidrawAPI.updateScene({
        elements: [...(currentElements || []), unlockedImageElement],
      })

      localStorage.setItem(
        'excalidraw-last-image-position',
        JSON.stringify(lastImagePosition.current)
      )
    },
    [excalidrawAPI]
  )

  const addVideoEmbed = useCallback(
    async (elementData: Record<string, unknown>, videoSrc: string) => {
      if (!excalidrawAPI) return

      const createVideoElement = (finalWidth: number, finalHeight: number) => {
        const videoElements = convertToExcalidrawElements([
          {
            type: 'embeddable',
            id: String(elementData.id ?? ''),
            x: Number(elementData.x ?? 0),
            y: Number(elementData.y ?? 0),
            width: finalWidth,
            height: finalHeight,
            link: videoSrc,
            strokeColor: '#000000',
            backgroundColor: 'transparent',
            fillStyle: 'solid',
            strokeWidth: 1,
            strokeStyle: 'solid',
            roundness: null,
            roughness: 1,
            opacity: 100,
            angle: 0,
            seed: Math.random(),
            version: 1,
            versionNonce: Math.random(),
            locked: false,
            isDeleted: false,
            groupIds: [],
            boundElements: [],
            updated: Date.now(),
            frameId: null,
            index: null,
            customData: {},
          },
        ])

        const currentElements = excalidrawAPI.getSceneElements()
        const newElements = [...currentElements, ...videoElements]

        excalidrawAPI.updateScene({
          elements: newElements,
        })
      }

      if (elementData.width && elementData.height) {
        createVideoElement(
          Number(elementData.width),
          Number(elementData.height)
        )
        return
      }

      const video = document.createElement('video')
      video.crossOrigin = 'anonymous'

      video.onloadedmetadata = () => {
        const videoWidth = video.videoWidth
        const videoHeight = video.videoHeight

        if (videoWidth && videoHeight) {
          const maxWidth = 800
          let finalWidth = videoWidth
          let finalHeight = videoHeight

          if (videoWidth > maxWidth) {
            const scale = maxWidth / videoWidth
            finalWidth = maxWidth
            finalHeight = videoHeight * scale
          }

          createVideoElement(finalWidth, finalHeight)
        } else {
          createVideoElement(320, 180)
        }
      }

      video.onerror = () => {
        createVideoElement(320, 180)
      }

      video.src = videoSrc
    },
    [excalidrawAPI]
  )

  const renderEmbeddable = useCallback(
    (element: NonDeleted<ExcalidrawEmbeddableElement>, _appState: AppState) => {
      const { link } = element

      if (
        link &&
        (link.includes('.mp4') ||
          link.includes('.webm') ||
          link.includes('.ogg') ||
          link.startsWith('blob:') ||
          link.includes('video'))
      ) {
        return (
          <EmbeddableVideo
            src={link}
            width={element.width}
            height={element.height}
          />
        )
      }

      return null
    },
    []
  )

  const handleImageGenerated = useCallback(
    (imageData: ISocket.SessionImageGeneratedEvent) => {
      if (imageData.canvas_id !== canvasId) {
        return
      }

      if (
        typeof imageData.file?.mimeType === 'string' &&
        imageData.file.mimeType.startsWith('video/')
      ) {
        return
      }

      addImageToExcalidraw(
        imageData.element as ExcalidrawImageElement,
        imageData.file as BinaryFileData
      )
    },
    [addImageToExcalidraw, canvasId]
  )

  const handleVideoGenerated = useCallback(
    (videoData: ISocket.SessionVideoGeneratedEvent) => {
      if (videoData.canvas_id !== canvasId) {
        return
      }

      addVideoEmbed(
        videoData.element as Record<string, unknown>,
        videoData.video_url
      )
    },
    [addVideoEmbed, canvasId]
  )

  useEffect(() => {
    eventBus.on('Socket::Session::ImageGenerated', handleImageGenerated)
    eventBus.on('Socket::Session::VideoGenerated', handleVideoGenerated)
    return () => {
      eventBus.off('Socket::Session::ImageGenerated', handleImageGenerated)
      eventBus.off('Socket::Session::VideoGenerated', handleVideoGenerated)
    }
  }, [handleImageGenerated, handleVideoGenerated])

  return (
    <div className={`${excalidrawClassName} h-full w-full`}>
      <Excalidraw
        theme={customTheme as Theme}
        langCode={langCode}
        excalidrawAPI={(api) => {
          setExcalidrawAPI(api)
          onReadyRef.current?.(api)
        }}
        onChange={handleChange}
        initialData={() => {
          const raw = initialSnapshot as ExcalidrawInitialDataState | null
          if (!raw) return null
          return {
            ...raw,
            appState: raw.appState
              ? { ...raw.appState, collaborators: undefined! }
              : raw.appState,
          }
        }}
        renderEmbeddable={renderEmbeddable}
        validateEmbeddable={(url: string) => {
          console.log('👇 Validating embeddable URL:', url)
          return true
        }}
        viewModeEnabled={false}
        zenModeEnabled={false}
        onPointerUpdate={(payload) => {
          if (payload.button === 'down' && Math.random() < 0.05) {
            // 与 react CanvasExcali 一致
          }
        }}
      />
    </div>
  )
}
