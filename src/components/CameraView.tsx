/**
 * CameraView：摄像头画面 + MediaPipe 手部关键点追踪 + 骨骼可视化
 * 状态与业务逻辑由父组件通过回调获取。
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react'
import { Loader2, ShieldCheck } from 'lucide-react'
import { getHandLandmarker, extractHands, HAND_CONNECTIONS, type FrameHand } from '../services/handTracking'
import { openCamera, closeCamera, type CameraErrorType } from '../services/camera'
import { useT } from '../i18n/useT'

export interface CameraViewHandle {
  /** 截取当前视频帧（jpeg dataURL，镜像方向与所见一致；未运行返回 null） */
  captureSnapshot: () => string | null
}

interface Props {
  active: boolean
  facing: 'user' | 'environment'
  showSkeleton: boolean
  /** 每帧回调：当前画面中的手部关键点 */
  onHands?: (hands: FrameHand[]) => void
  onError?: (type: CameraErrorType | 'model') => void
  /** 取景范围提示框 */
  guide?: boolean
  className?: string
}

const CameraView = forwardRef<CameraViewHandle, Props>(function CameraView(
  { active, facing, showSkeleton, onHands, onError, guide = true, className = '' },
  ref
) {
  const t = useT()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef(0)
  const streamRef = useRef<MediaStream | null>(null)
  const videoTsRef = useRef(-1)
  const onHandsRef = useRef(onHands)
  onHandsRef.current = onHands
  const onErrorRef = useRef(onError)
  onErrorRef.current = onError

  const [phase, setPhase] = useState<'idle' | 'starting' | 'running' | 'error'>('idle')
  const [errorType, setErrorType] = useState<CameraErrorType | 'model' | null>(null)

  useEffect(() => {
    if (!active) {
      setPhase('idle')
      return
    }
    let cancelled = false
    let landmarker: Awaited<ReturnType<typeof getHandLandmarker>> | null = null

    setPhase('starting')
    setErrorType(null)

    async function start() {
      const video = videoRef.current
      if (!video) return
      const { stream, error } = await openCamera(video, facing)
      if (cancelled) {
        if (stream) closeCamera(null, stream)
        return
      }
      if (error || !stream) {
        setPhase('error')
        setErrorType(error?.type ?? 'unknown')
        onErrorRef.current?.(error?.type ?? 'unknown')
        return
      }
      streamRef.current = stream

      try {
        landmarker = await getHandLandmarker()
      } catch {
        if (!cancelled) {
          setPhase('error')
          setErrorType('model')
          onErrorRef.current?.('model')
        }
        return
      }
      if (cancelled) return

      setPhase('running')

      const loop = () => {
        if (cancelled) return
        rafRef.current = requestAnimationFrame(loop)
        const v = videoRef.current
        if (!v || v.readyState < 2) return
        // 避免对同一帧重复检测
        if (v.currentTime === videoTsRef.current) return
        videoTsRef.current = v.currentTime

        let hands: FrameHand[] = []
        try {
          const result = landmarker!.detectForVideo(v, performance.now())
          hands = extractHands(result)
        } catch {
          return
        }

        if (showSkeleton) drawSkeleton(canvasRef.current, v, hands)
        else clearCanvas(canvasRef.current)

        onHandsRef.current?.(hands)
      }
      rafRef.current = requestAnimationFrame(loop)
    }

    start()

    return () => {
      cancelled = true
      cancelAnimationFrame(rafRef.current)
      closeCamera(videoRef.current, streamRef.current)
      streamRef.current = null
      videoTsRef.current = -1
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, facing])

  // 骨骼开关变化时清除画布
  useEffect(() => {
    if (!showSkeleton) clearCanvas(canvasRef.current)
  }, [showSkeleton])

  // 暴露截图能力：把当前视频帧缩小绘制为 jpeg
  useImperativeHandle(ref, () => ({
    captureSnapshot: () => {
      const v = videoRef.current
      if (!v || v.readyState < 2 || !v.videoWidth) return null
      const w = 180
      const h = Math.max(1, Math.round((w * v.videoHeight) / v.videoWidth))
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const ctx = c.getContext('2d')
      if (!ctx) return null
      if (facing === 'user') {
        ctx.translate(w, 0)
        ctx.scale(-1, 1)
      }
      ctx.drawImage(v, 0, 0, w, h)
      return c.toDataURL('image/jpeg', 0.72)
    },
  }))

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-gray-900 ${className}`}
    >
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`h-full w-full object-cover ${facing === 'user' ? 'scale-x-[-1]' : ''}`}
      />
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 h-full w-full ${facing === 'user' ? 'scale-x-[-1]' : ''}`}
      />

      {/* 取景范围提示 */}
      {guide && phase === 'running' && (
        <div className="pointer-events-none absolute inset-6 rounded-3xl border-2 border-dashed border-white/30">
          <span className="absolute left-3 top-2 rounded-full bg-black/30 px-2 py-0.5 text-[10px] text-white/80">
            上半身取景范围
          </span>
        </div>
      )}

      {/* 隐私提示 */}
      {phase === 'running' && (
        <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-black/40 px-2 py-1 text-[10px] text-white/85">
          <ShieldCheck size={12} />
          本地处理
        </div>
      )}

      {/* 加载/错误覆盖层 */}
      {phase === 'starting' && (
        <Overlay>
          <Loader2 size={28} className="animate-spin text-white" />
          <p className="mt-2 text-sm text-white/90">{t('cameraStarting')}</p>
        </Overlay>
      )}
      {phase === 'idle' && (
        <Overlay>
          <p className="text-sm text-white/70">{t('cameraOff')}</p>
        </Overlay>
      )}
      {phase === 'error' && (
        <Overlay>
          <p className="px-6 text-center text-sm text-white/90">
            {errorType === 'permission_denied'
              ? t('cameraDenied')
              : errorType === 'model'
                ? t('modelError')
                : errorType === 'insecure_context'
                  ? t('cameraInsecure')
                  : t('cameraUnavailable')}
          </p>
        </Overlay>
      )}
    </div>
  )
})

export default CameraView

function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
      {children}
    </div>
  )
}

function clearCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  ctx?.clearRect(0, 0, canvas.width, canvas.height)
}

/** 将视频帧中的关键点绘制为手部骨骼（object-cover 映射） */
function drawSkeleton(
  canvas: HTMLCanvasElement | null,
  video: HTMLVideoElement,
  hands: FrameHand[]
) {
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.max(1, Math.round(rect.width * dpr))
  const h = Math.max(1, Math.round(rect.height * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, w, h)

  const vw = video.videoWidth || 1
  const vh = video.videoHeight || 1
  const scale = Math.max(w / vw, h / vh)
  const offX = (w - vw * scale) / 2
  const offY = (h - vh * scale) / 2

  for (const hand of hands) {
    const pts = hand.landmarks.map((p) => ({
      x: p.x * vw * scale + offX,
      y: p.y * vh * scale + offY,
    }))
    ctx.strokeStyle = hand.handedness === 'Left' ? '#7BE0B0' : '#7B9FFF'
    ctx.lineWidth = 3 * dpr
    ctx.lineCap = 'round'
    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath()
      ctx.moveTo(pts[a].x, pts[a].y)
      ctx.lineTo(pts[b].x, pts[b].y)
      ctx.stroke()
    }
    ctx.fillStyle = '#FFFFFF'
    for (const p of pts) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2.5 * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#FFD166'
    for (const tip of [4, 8, 12, 16, 20]) {
      ctx.beginPath()
      ctx.arc(pts[tip].x, pts[tip].y, 3.5 * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
